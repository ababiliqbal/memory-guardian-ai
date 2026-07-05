"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface Message {
    id: string;
    sender: "ai" | "user";
    text: string;
}

export function useSeniorExtraction() {
    const router = useRouter();
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [isChatMode, setIsChatMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        jenjang: "SMK",
        nama: "",
        mapel: "",
        lamaMengajar: "",
        consent: false,
    });

    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(120);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);
    const [modalMessage, setModalMessage] = useState<string | null>(null);
    const [showConfirmEnd, setShowConfirmEnd] = useState(false);
    const [isFormMounted, setIsFormMounted] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);


    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const currentSession = sessionStorage.getItem("sessionId");
        if (!currentSession) router.push("/");
        else setSessionId(currentSession);

        const timer = setTimeout(() => setIsFormMounted(true), 100);
        return () => clearTimeout(timer);
    }, [router]);


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);


    useEffect(() => {
        const textarea = document.getElementById("chat-input");
        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [inputText]);


    useEffect(() => {
        if (recordingTime <= 0 && isRecording) {
            stopRecording();
            setModalMessage("Batas waktu 2 menit telah habis. Sistem sedang memproses rekaman Anda...");
        }
    }, [recordingTime, isRecording]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;


        if (name === "nama" && /\d/.test(value)) {
            return;
        }

        const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.consent) return setModalMessage("Mohon centang kotak persetujuan etis.");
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
            } else setModalMessage("Gagal: " + result.message);
        } catch (error) {
            setModalMessage("Gagal terhubung ke server.");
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
            setModalMessage("Izin mikrofon ditolak atau perangkat tidak mendukung.");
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
                setModalMessage("Gagal menyalin suara: " + result.message);
            }
        } catch (error) {
            setModalMessage("Koneksi terputus. Gagal menyalin suara.");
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
        setInputText("");


        const updatedMessages = [
            ...messages,
            { id: Date.now().toString(), sender: "user" as const, text: userText },
        ];
        setMessages(updatedMessages);
        setIsAiTyping(true);

        try {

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
                setModalMessage("Kecerdasan buatan gagal merespons. Silakan coba lagi.");
            }
        } catch (error) {
            setModalMessage("Koneksi terputus saat menghubungi AI.");
        } finally {
            setIsAiTyping(false);
        }
    };

    const handleManualEndClick = () => {
        const userMessageCount = messages.filter((m) => m.sender === "user").length;
        if (userMessageCount === 0) {
            setModalMessage("Belum ada pengalaman atau taktik yang Anda bagikan di sesi ini.");
            return;
        }
        setShowConfirmEnd(true);
    };

    const handleEndSession = async () => {
        // Validasi pencegahan simpan data kosong
        const userMessageCount = messages.filter((m) => m.sender === "user").length;
        if (userMessageCount === 0) {
            setModalMessage("Belum ada pengalaman atau taktik yang Anda bagikan di sesi ini.");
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
                setModalMessage("Kearifan pedagogis Anda telah berhasil diabadikan. Terima kasih atas dedikasi Anda!");
                sessionStorage.removeItem("sessionId"); // Pembersihan cache sisi klien
                router.push("/"); // Evakuasi navigasi kembali ke Portal Utama
            } else {
                setModalMessage("Terjadi hambatan penyimpanan: " + result.message);
            }
        } catch (error) {
            setModalMessage("Koneksi terputus secara mendadak saat memproses enkripsi data.");
        } finally {
            setIsExtracting(false);
        }
    };

    return {
        router,
        isChatMode,
        isLoading,
        formData,
        messages,
        inputText,
        setInputText,
        isRecording,
        recordingTime,
        isTranscribing,
        isAiTyping,
        isExtracting,
        modalMessage,
        setModalMessage,
        showConfirmEnd,
        setShowConfirmEnd,
        isFormMounted,
        messagesEndRef,
        handleInputChange,
        handleSubmit,
        toggleRecording,
        handleSendMessage,
        handleManualEndClick,
        handleEndSession,
        formatTime,
    };
}