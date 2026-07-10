"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// ==========================================
// KONSTANTA SISTEM
// ==========================================
const MAX_RECORDING_TIME = 120; // Maksimal durasi rekaman (dalam detik)
const MIN_AUDIO_SIZE = 1500;    // Minimal ukuran file (byte) untuk mencegah pengiriman audio kosong

interface Message {
    id: string;
    sender: "ai" | "user";
    text: string;
}

export function useSeniorExtraction() {
    const router = useRouter();

    // ==========================================
    // 1. STATE & REFERENSI (REFS)
    // ==========================================
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [isFormMounted, setIsFormMounted] = useState(false);

    // State Navigasi & Status Layar
    const [isChatMode, setIsChatMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [modalMessage, setModalMessage] = useState<string | null>(null);
    const [showConfirmEnd, setShowConfirmEnd] = useState(false);
    const [isSessionSaved, setIsSessionSaved] = useState(false);
    const [showDuplicatePrompt, setShowDuplicatePrompt] = useState(false);
    const [duplicateSessionIds, setDuplicateSessionIds] = useState<string[]>([]);

    // State Data Profil
    const [formData, setFormData] = useState({
        jenjang: "SMK",
        nama: "",
        mapel: "",
        lamaMengajar: "",
        consent: false,
    });

    // State Ruang Obrolan & Sintesis AI
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isExtracting, setIsExtracting] = useState(false);

    // State Perekam Suara (Voice Note)
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(MAX_RECORDING_TIME);
    const [isTranscribing, setIsTranscribing] = useState(false);

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // ==========================================
    // 2. LIFECYCLE EFFECTS
    // ==========================================
    useEffect(() => {
        const currentSession = sessionStorage.getItem("sessionId");
        if (!currentSession) {
            router.push("/");
        } else {
            setSessionId(currentSession);
        }

        const timer = setTimeout(() => setIsFormMounted(true), 100);
        return () => clearTimeout(timer);
    }, [router]);

    // Menggulir ke pesan paling bawah secara otomatis
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Peregangan otomatis textarea (Anti-Truncation)
    useEffect(() => {
        const textarea = document.getElementById("chat-input");
        if (textarea) {
            textarea.style.height = "auto";
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    }, [inputText]);

    // Pemutus otomatis rekaman jika batas waktu habis
    useEffect(() => {
        if (recordingTime <= 0 && isRecording) {
            stopRecording();
            setModalMessage("Batas waktu rekaman telah habis. Sistem sedang memproses suara Anda...");
        }
    }, [recordingTime, isRecording]);

    // ==========================================
    // 3. HANDLER FORM METADATA
    // ==========================================
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        // Validasi ketat nama: Hanya mengizinkan huruf, spasi, titik, dan petik tunggal
        if (name === "nama" && value !== "") {
            const nameRegex = /^[a-zA-Z\s\.']*$/;
            if (!nameRegex.test(value)) return;
        }

        const checked = type === "checkbox" ? (e.target as HTMLInputElement).checked : undefined;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const proceedWithSubmission = async (deleteSessionIds: string[] = []) => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/session/update", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId, ...formData, deleteSessionIds }),
            });
            const result = await response.json();

            if (result.success) {
                setMessages([
                    {
                        id: Date.now().toString(),
                        sender: "ai",
                        text: `Halo Bapak/Ibu ${formData.nama}. Mengajar ${formData.mapel} di jenjang SMK selama ${formData.lamaMengajar} tahun pastinya memberikan Bapak/Ibu banyak strategi andalan yang mungkin tidak ada di buku teks. Bisa ceritakan satu pengalaman paling menarik terkait cara Bapak/Ibu mengajar, menentukan standar materi (seperti pemilihan teknologi/framework), atau saat menghadapi tantangan spesifik di kelas/laboratorium? Kami sangat ingin tahu bagaimana Bapak/Ibu menyelesaikannya.`,
                    },
                ]);
                setIsChatMode(true);
            } else {
                setModalMessage("Gagal: " + result.message);
            }
        } catch (error) {
            setModalMessage("Gagal terhubung ke server institusi.");
        } finally {
            setIsLoading(false);
            setShowDuplicatePrompt(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.consent) {
            return setModalMessage("Mohon centang kotak persetujuan etis.");
        }
        setIsLoading(true);

        try {
            const checkResponse = await fetch("/api/session/check", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nama: formData.nama, mapel: formData.mapel }),
            });
            const checkResult = await checkResponse.json();

            if (checkResult.success && checkResult.exists) {
                setDuplicateSessionIds(checkResult.sessionIds);
                setShowDuplicatePrompt(true);
                setIsLoading(false);
                return;
            }

            await proceedWithSubmission();
        } catch (error) {
            setModalMessage("Gagal mengecek data ke server institusi.");
            setIsLoading(false);
        }
    };

    // ==========================================
    // 4. HANDLER PEREKAM SUARA (AUDIO PIPELINE)
    // ==========================================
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

                // Pencegahan pengiriman audio kosong/terlalu singkat ke API
                if (audioBlob.size < MIN_AUDIO_SIZE) {
                    setModalMessage("Durasi rekaman terlalu singkat. Mohon ulangi kembali.");
                    return;
                }
                await processAudio(audioBlob);
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(MAX_RECORDING_TIME);

            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev - 1);
            }, 1000);
        } catch (error) {
            setModalMessage("Izin mikrofon ditolak atau perangkat keras tidak mendukung.");
        }
    };

    const stopRecording = () => {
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
                setInputText((prev) => (prev ? prev + " " + result.text : result.text));
            } else {
                setModalMessage("Gagal menyalin suara: " + result.message);
            }
        } catch (error) {
            setModalMessage("Koneksi terputus. Gagal memproses data suara.");
        } finally {
            setIsTranscribing(false);
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    // ==========================================
    // 5. HANDLER PESAN & SINTESIS AI
    // ==========================================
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

        const userMessageCount = updatedMessages.filter((m) => m.sender === "user").length;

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
                const aiMessage = { id: Date.now().toString(), sender: "ai" as const, text: result.text };
                setMessages((prev) => [...prev, aiMessage]);
            } else {
                setModalMessage("Kecerdasan buatan gagal merespons. Silakan coba lagi.");
            }
        } catch (error) {
            setModalMessage("Koneksi terputus saat menghubungi mesin AI.");
        } finally {
            setIsAiTyping(false);
        }
    };

    // ==========================================
    // 6. HANDLER TERMINASI & PENYIMPANAN
    // ==========================================
    const handleManualEndClick = () => {
        const userMessageCount = messages.filter((m) => m.sender === "user").length;
        if (userMessageCount < 8) {
            return setModalMessage("Sesi belum bisa diakhiri. Minimal harus ada 8 interaksi percakapan agar data dapat tersimpan.");
        }
        setShowConfirmEnd(true);
    };

    const handleEndSession = async (finalMessages?: Message[] | any) => {
        const msgs = Array.isArray(finalMessages) ? finalMessages : messages;
        const userMessageCount = msgs.filter((m) => m.sender === "user").length;
        if (userMessageCount === 0) {
            return setModalMessage("Belum ada pengalaman atau taktik yang Anda bagikan di sesi ini.");
        }

        setIsExtracting(true);

        try {
            const response = await fetch("/api/extract", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    metadata: formData,
                    messages: msgs,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setModalMessage("Kearifan pedagogis Anda telah berhasil diabadikan. Terima kasih atas dedikasi Anda!");
                setIsSessionSaved(true);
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
        isSessionSaved,
        showDuplicatePrompt,
        setShowDuplicatePrompt,
        duplicateSessionIds,
        proceedWithSubmission,
    };
}