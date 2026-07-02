"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Definisi Tipe Pesan
interface Message {
    id: string;
    sender: "ai" | "user";
    text: string;
}

export default function SeniorExtractionRoom() {
    const router = useRouter();

    // --- STATE MODUL 1: Form & Navigasi (Dari Eksekusi Sebelumnya) ---
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [isChatMode, setIsChatMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        jenjang: "SMA",
        nama: "",
        mapel: "",
        lamaMengajar: "",
        consent: false,
    });

    // --- STATE MODUL 2: Chat & Perekam Suara ---
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(120); // Timer 2 menit (120 detik)
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Referensi Perekam Suara
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const currentSession = sessionStorage.getItem("sessionId");
        if (!currentSession) router.push("/");
        else setSessionId(currentSession);
    }, [router]);

    // Efek Auto-Scroll Obrolan
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Efek Pemantau Timer Voice Note
    useEffect(() => {
        if (recordingTime <= 0 && isRecording) {
            stopRecording();
            alert("Batas waktu 2 menit telah habis. Sistem sedang memproses rekaman Anda...");
        }
    }, [recordingTime, isRecording]);

    useEffect(() => {
        const userMessageCount = messages.filter((m) => m.sender === "user").length;

        // Pelatuk otomatis saat batas 4 siklus tercapai dan AI selesai merespons penutupan
        if (userMessageCount >= 4 && !isAiTyping && !isExtracting) {
            const timer = setTimeout(() => {
                handleEndSession();
            }, 7000); // Penundaan 7 detik untuk memberikan ruang baca visual narasumber
            return () => clearTimeout(timer);
        }
    }, [messages, isAiTyping]);

    // Handler Form (Modul 1)
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.consent) return alert("Mohon centang kotak persetujuan etis.");
        setIsLoading(true);

        try {
            const response = await fetch("/api/session/update", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId, ...formData }),
            });
            const result = await response.json();

            if (result.success) {
                // Memicu pesan selamat datang saat masuk mode chat
                setMessages([
                    {
                        id: Date.now().toString(),
                        sender: "ai",
                        text: `Halo Bapak/Ibu ${formData.nama}. Mengajar ${formData.mapel} di jenjang ${formData.jenjang} selama ${formData.lamaMengajar} tahun tentu memberikan banyak suka duka. Bisa ceritakan satu momen atau tantangan paling sulit yang pernah Bapak/Ibu hadapi saat menangani perilaku siswa di kelas, dan bagaimana Bapak/Ibu berhasil mengatasinya?`,
                    },
                ]);
                setIsChatMode(true);
            } else alert("Gagal: " + result.message);
        } catch (error) {
            alert("Gagal terhubung ke server.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- LOGIKA PEREKAM SUARA (Voice Note) ---
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = async () => {
                stream.getTracks().forEach((track) => track.stop());
                const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
                await processAudio(audioBlob);
            };

            mediaRecorder.start();
            setIsRecording(true);

            // Ubah angka ini ke 10 atau 15 detik saja untuk keperluan testing cepat
            setRecordingTime(120);

            // Timer murni penghitung mundur
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev - 1);
            }, 1000);
        } catch (error) {
            alert("Izin mikrofon ditolak atau perangkat tidak mendukung.");
        }
    };

    const stopRecording = () => {
        // Validasi tambahan agar tidak memicu error jika API hardware sudah mati
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const toggleRecording = () => {
        if (isRecording) stopRecording();
        else startRecording();
    };

    // Pemrosesan Audio ke API Whisper
    const processAudio = async (audioBlob: Blob) => {
        setIsTranscribing(true);
        const formDataPayload = new FormData();
        formDataPayload.append("file", audioBlob);

        try {
            const response = await fetch("/api/transcribe", {
                method: "POST",
                body: formDataPayload,
            });
            const result = await response.json();

            if (result.success) {
                // Tambahkan hasil teks dari suara ke dalam kolom input
                setInputText((prev) => (prev ? prev + " " + result.text : result.text));
            } else {
                // MEMUNCULKAN ERROR ASLI DARI BACKEND
                alert("Gagal menyalin suara: " + result.message);
            }
        } catch (error) {
            alert("Koneksi terputus. Gagal menyalin suara.");
        } finally {
            setIsTranscribing(false);
        }
    };

    // Format Timer M:SS
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    // Handler Kirim Pesan Teks 
    const handleSendMessage = async () => {
        if (!inputText.trim()) return;

        const userText = inputText.trim();
        setInputText(""); // Kosongkan input segera setelah diklik

        // 1. Simpan pesan pengguna ke memori UI
        const updatedMessages = [
            ...messages,
            { id: Date.now().toString(), sender: "user" as const, text: userText },
        ];
        setMessages(updatedMessages);
        setIsAiTyping(true); // Kunci layar agar pengguna tidak menembak API berulang kali

        try {
            // 2. Kirim seluruh riwayat obrolan beserta metadata profil ke LangChain
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: updatedMessages,
                    metadata: formData,
                }),
            });

            const result = await response.json();

            if (result.success) {
                // 3. Tambahkan balasan AI ke layar
                setMessages((prev) => [
                    ...prev,
                    { id: Date.now().toString(), sender: "ai", text: result.text },
                ]);
            } else {
                alert("Kecerdasan buatan gagal merespons. Silakan coba lagi.");
            }
        } catch (error) {
            alert("Koneksi terputus saat menghubungi AI.");
        } finally {
            setIsAiTyping(false);
        }
    };

    const handleEndSession = async () => {
        // Validasi pencegahan simpan data kosong
        const userMessageCount = messages.filter((m) => m.sender === "user").length;
        if (userMessageCount === 0) {
            alert("Belum ada pengalaman atau taktik yang Anda bagikan di sesi ini.");
            return;
        }

        setIsExtracting(true);

        try {
            const response = await fetch("/api/extract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    metadata: formData,
                    messages,
                }),
            });

            const result = await response.json();

            if (result.success) {
                alert("Kearifan pedagogis Anda telah berhasil diabadikan. Terima kasih atas dedikasi Anda!");
                sessionStorage.removeItem("sessionId"); // Pembersihan cache sisi klien
                router.push("/"); // Evakuasi navigasi kembali ke Portal Utama
            } else {
                alert("Terjadi hambatan penyimpanan: " + result.message);
            }
        } catch (error) {
            alert("Koneksi terputus secara mendadak saat memproses enkripsi data.");
        } finally {
            setIsExtracting(false);
        }
    };

    // --- RENDER BLOK 1: RUANG OBROLAN (MODUL 2) ---
    if (isChatMode) {
        return (
            <main className="min-h-screen flex flex-col bg-gray-50">
                {/* Header Tetap dengan Tombol Akhiri Sesi */}
                <header className="fixed top-0 w-full bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Ruang Ekstraksi</h1>
                        <p className="text-sm text-gray-500">Merekam pengalaman {formData.nama}</p>
                    </div>
                    <button
                        onClick={handleEndSession}
                        disabled={isExtracting}
                        className="px-5 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {isExtracting ? "Menyandikan Data..." : "Akhiri Sesi & Simpan"}
                    </button>
                </header>

                {/* Kanvas Obrolan Minimalis */}
                <div className="flex-1 w-full max-w-3xl mx-auto pt-24 pb-32 px-4 space-y-6">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                            <div
                                className={`max-w-[85%] p-4 rounded-2xl ${msg.sender === "user"
                                    ? "bg-gray-900 text-white rounded-br-none"
                                    : "bg-white text-gray-900 border border-gray-200 shadow-sm rounded-bl-none"
                                    }`}
                            >
                                <p className="leading-relaxed">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Kotak Input Bawah */}
                <div className="fixed bottom-0 w-full bg-white border-t border-gray-200 p-4">
                    <div className="max-w-3xl mx-auto flex flex-col gap-2">

                        {/* Indikator Status Perekaman */}
                        {isRecording && (
                            <div className="flex items-center gap-2 text-red-600 text-sm font-medium animate-pulse">
                                <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                                Merekam... Sisa Waktu: {formatTime(recordingTime)}
                            </div>
                        )}
                        {isTranscribing && (
                            <div className="text-gray-500 text-sm font-medium animate-pulse">
                                Menyalin suara ke teks...
                            </div>
                        )}

                        {/* Input Teks dan Kontrol */}
                        <div className="flex items-end gap-2">
                            <textarea
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Ketik atau rekam suara pengalaman Anda..."
                                className="flex-1 max-h-32 min-h-[56px] p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 resize-y"
                                disabled={isRecording || isTranscribing || isAiTyping}
                            />

                            <button
                                onClick={toggleRecording}
                                disabled={isTranscribing}
                                className={`p-4 rounded-xl flex-shrink-0 transition-all ${isRecording
                                    ? "bg-red-100 text-red-600 border border-red-300"
                                    : "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
                                    }`}
                                title={isRecording ? "Hentikan Rekaman" : "Mulai Rekam Suara"}
                            >
                                {/* SVG Icon Mic Sederhana */}
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
                                </svg>
                            </button>

                            <button
                                onClick={handleSendMessage}
                                disabled={!inputText.trim() || isRecording || isTranscribing || isAiTyping}
                                className="p-4 bg-gray-900 text-white rounded-xl flex-shrink-0 hover:bg-gray-800 disabled:opacity-50 transition-all"
                            >
                                {isAiTyping ? "Memproses..." : "Kirim"}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // --- RENDER BLOK 2: Form Metadata (Tetap Sama Seperti Sebelumnya) ---
    return (
        // ... (Kode form gerbang masuk tetap persis seperti yang Anda uji sebelumnya) ...
        <main className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6">
            <div className="w-full max-w-xl bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Persetujuan & Profil</h1>
                    <p className="text-gray-500">Mohon lengkapi data berikut agar AI dapat menyesuaikan konteks wawancara dengan pengalaman Anda.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Jenjang Pendidikan</label>
                            <select name="jenjang" value={formData.jenjang} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 cursor-pointer">
                                <option value="SD">SD / Sederajat</option>
                                <option value="SMP">SMP / Sederajat</option>
                                <option value="SMA">SMA / Sederajat</option>
                                <option value="SMK">SMK / Sederajat</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-700">Lama Mengajar (Tahun)</label>
                            <input type="number" name="lamaMengajar" min="1" max="60" required value={formData.lamaMengajar} onChange={handleInputChange} placeholder="Misal: 15" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Nama Lengkap (Tanpa Gelar)</label>
                        <input type="text" name="nama" required value={formData.nama} onChange={handleInputChange} placeholder="Ketik nama panggilan atau nama lengkap Anda" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Mata Pelajaran Spesifik</label>
                        <input type="text" name="mapel" required value={formData.mapel} onChange={handleInputChange} placeholder="Misal: Biologi, Matematika Peminatan, dll." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" />
                    </div>
                    <hr className="border-gray-100 my-6" />
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <input type="checkbox" name="consent" id="consent" checked={formData.consent} onChange={handleInputChange} className="mt-1 w-5 h-5 text-gray-900 bg-white border-gray-300 rounded cursor-pointer" />
                        <label htmlFor="consent" className="text-sm text-gray-600 leading-relaxed cursor-pointer">
                            Saya secara sadar bersedia membagikan pengalaman mengajar saya. Saya memahami bahwa data teks dan suara yang saya berikan akan diolah oleh kecerdasan buatan untuk membantu generasi pendidik muda di masa depan.
                        </label>
                    </div>
                    <button type="submit" disabled={isLoading || !formData.consent} className="w-full px-6 py-4 mt-4 bg-gray-900 text-white text-lg font-semibold rounded-lg shadow-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? "Memproses Data..." : "Mulai Wawancara"}
                    </button>
                </form>
            </div>
        </main>
    );
}