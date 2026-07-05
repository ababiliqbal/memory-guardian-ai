"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function JuniorSynthesisPage() {
    const router = useRouter();

    // State Manajemen RAG
    const [query, setQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [ragResult, setRagResult] = useState<string | null>(null);
    const [sources, setSources] = useState<any[]>([]);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    
    // UI State for transitions
    const [hasSearched, setHasSearched] = useState(false);
    
    // Typewriter State
    const [isTyping, setIsTyping] = useState(false);
    const [displayedRagResult, setDisplayedRagResult] = useState("");
    const typingIntervalRef = useRef<any>(null);

    // Modal State
    const [activeQuoteIndex, setActiveQuoteIndex] = useState<number | null>(null);

    // Initial Mount Animation State
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Ref untuk mengatur tinggi textarea secara dinamis (Anti-Truncation)
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Fungsi peregangan otomatis (auto-resize) textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [query]);

    // Effect for Typewriter animation
    useEffect(() => {
        if (isTyping && ragResult) {
            let currentIndex = 0;
            typingIntervalRef.current = setInterval(() => {
                if (currentIndex < ragResult.length) {
                    setDisplayedRagResult(ragResult.slice(0, currentIndex + 1));
                    currentIndex++;
                } else {
                    if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
                    setIsTyping(false);
                }
            }, 15); // Kecepatan ketik
        }
        return () => {
            if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
        };
    }, [isTyping, ragResult]);

    const handleSkipTyping = () => {
        if (isTyping && ragResult) {
            if (typingIntervalRef.current) clearInterval(typingIntervalRef.current);
            setDisplayedRagResult(ragResult);
            setIsTyping(false);
        }
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        // Trigger animasi memindahkan search bar ke atas
        setHasSearched(true);

        // Reset state sebelum pencarian baru
        setIsLoading(true);
        setRagResult(null);
        setSources([]);
        setErrorMsg(null);
        setDisplayedRagResult("");
        setIsTyping(false);

        try {
            // Menembak API RAG Backend
            const response = await fetch("/api/rag", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setRagResult(data.synthesizedResponse);
                setSources(data.sources || []);
                setIsTyping(true); // Memulai animasi ketik setelah data diterima
            } else {
                setErrorMsg(data.message || "Gagal mendapatkan solusi dari sistem.");
            }
        } catch (error) {
            setErrorMsg("Koneksi terputus. Gagal menghubungi mesin sintesis.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-stone-200 pb-20">
            {/* Header Minimalis & Profesional */}
            <header className="px-6 py-4 bg-white/70 backdrop-blur-md border-b border-stone-200 flex justify-between items-center sticky top-0 z-50 transition-all">
                <h1 className="text-lg font-semibold tracking-tight text-stone-800 flex items-center gap-2">
                    Memory Guardian
                </h1>
                <button
                    onClick={() => router.push("/")}
                    className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors"
                >
                    Kembali
                </button>
            </header>

            {/* Main Content Area */}
            <main className={`max-w-3xl mx-auto px-6 transition-all duration-[1200ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] flex flex-col items-center ${hasSearched ? "py-8" : "py-12 md:py-16"} ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}>

                {/* Judul & Instruksi - Menghilang saat mencari */}
                <div className={`text-center overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                    hasSearched ? "opacity-0 max-h-0 scale-95 mb-0" : "opacity-100 max-h-[500px] scale-100 mb-10"
                }`}>
                    <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">Ruang Sintesis Pedagogis</h2>
                    <p className="text-stone-600 max-w-xl mx-auto leading-relaxed text-lg">
                        Ceritakan kendala spesifik yang Anda hadapi di ruang kelas. AI kami akan mencari solusi taktis dari pengalaman para pendidik senior yang telah melewati masalah serupa.
                    </p>
                </div>

                {/* Natural Language Search Bar */}
                <form onSubmit={handleSearch} className={`w-full relative flex flex-col items-end group z-20 transition-all duration-1000 delay-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
                    <div className={`w-full relative bg-white transition-all duration-500 ease-out overflow-hidden ${
                        hasSearched 
                        ? "shadow-sm border border-stone-200 rounded-xl focus-within:border-stone-400 focus-within:ring-2 focus-within:ring-stone-900/5" 
                        : "shadow-xl shadow-stone-200/50 border border-stone-200 rounded-2xl focus-within:border-stone-400 focus-within:ring-4 focus-within:ring-stone-900/5"
                    }`}>
                        <textarea
                            ref={textareaRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Contoh: Bagaimana cara menangani siswa kelas 11 yang sering mengantuk saat pelajaran di jam siang?"
                            className={`w-full bg-transparent text-stone-800 placeholder:text-stone-400 focus:outline-none resize-none transition-all duration-200 overflow-y-auto max-h-[250px] ${
                                hasSearched ? "p-4 text-base min-h-[60px]" : "p-5 md:p-6 text-lg min-h-[72px]"
                            }`}
                            rows={1}
                        />
                    </div>

                    {/* Pesan Error Jika Ada */}
                    {errorMsg && (
                        <p className="w-full mt-3 text-red-500 text-sm font-medium text-left animate-fade-in-up">
                            {errorMsg}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={!query.trim() || isLoading}
                        className={`mt-4 font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                            hasSearched 
                            ? "px-5 py-2.5 bg-stone-900 text-white hover:bg-stone-800 rounded-lg shadow-sm text-sm" 
                            : "px-8 py-3.5 bg-stone-900 text-white hover:bg-stone-800 rounded-xl shadow-md hover:shadow-lg text-base"
                        }`}
                    >
                        {isLoading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                Memproses...
                            </>
                        ) : (
                            "Temukan Solusi"
                        )}
                    </button>
                </form>

                {/* Output Area - Muncul perlahan di bawah setelah pencarian */}
                <div className={`w-full transition-all duration-700 ease-out ${
                    hasSearched ? "opacity-100 translate-y-0 mt-8" : "opacity-0 translate-y-8 pointer-events-none absolute"
                }`}>
                    
                    {/* Skeleton Loader while loading */}
                    {isLoading && !ragResult && (
                        <div className="w-full space-y-6 animate-pulse mt-4">
                            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                                <div className="h-4 bg-stone-200 rounded w-1/4"></div>
                                <div className="space-y-2">
                                    <div className="h-4 bg-stone-200 rounded w-full"></div>
                                    <div className="h-4 bg-stone-200 rounded w-5/6"></div>
                                    <div className="h-4 bg-stone-200 rounded w-4/6"></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* RAG Output Block */}
                    {ragResult && (
                        <div className="w-full animate-fade-in-up">
                            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-stone-200">
                                <div className="mb-6 border-b border-stone-100 pb-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className={`w-2 h-2 rounded-full ${isTyping ? "bg-blue-500 animate-pulse" : "bg-emerald-500"}`}></div>
                                        <h3 className="text-sm font-semibold text-stone-600 uppercase tracking-widest">
                                            Solusi Taktis
                                        </h3>
                                    </div>
                                    <p 
                                        onClick={isTyping ? handleSkipTyping : undefined}
                                        className={`text-xs italic leading-relaxed transition-colors duration-300 ${
                                            isTyping 
                                            ? "text-blue-500 cursor-pointer hover:text-blue-600 font-medium animate-pulse" 
                                            : "text-stone-400"
                                        }`}
                                    >
                                        {isTyping 
                                            ? "Sedang memikirkan solusi... (Klik di sini untuk skip animasi)" 
                                            : "*Keterangan: Solusi di bawah ini dirumuskan secara otomatis oleh sistem dengan mensintesis kebijaksanaan dan pengalaman dari para pendidik senior."}
                                    </p>
                                </div>
                                <div className="prose prose-stone max-w-none text-stone-800 leading-relaxed text-[17px]">
                                    {displayedRagResult.split('\n').map((paragraph, index, arr) => (
                                        <p key={index} className="mb-4 last:mb-0">
                                            {paragraph}
                                            {isTyping && index === arr.length - 1 && (
                                                <span className="inline-block w-1.5 h-4 ml-1 bg-stone-400 animate-pulse align-middle"></span>
                                            )}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Wisdom Source Cards */}
                    {sources.length > 0 && (
                        <div className="w-full mt-10 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                            <h3 className="text-sm font-semibold text-stone-500 uppercase tracking-widest mb-5 pl-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                Referensi Pendidik
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {sources.map((source, index) => {
                                    // Ekstraksi lama pengalaman dari teks kontent (berdasarkan format yang disimpan di DB)
                                    const expMatch = source.content?.match(/\((\d+)\s*tahun pengalaman\)/i);
                                    const experienceText = expMatch ? `${expMatch[1]} Tahun` : "";

                                    return (
                                        <div
                                            key={source.id || index}
                                            className="bg-white p-5 rounded-xl border border-stone-200 hover:border-stone-300 hover:shadow-md transition-all duration-300 flex flex-col cursor-default"
                                        >
                                            <div className="mb-3 border-b border-stone-100 pb-3">
                                                <h4 className="font-semibold text-stone-800 truncate" title={source.educator_name}>
                                                    {source.educator_name}
                                                </h4>
                                                <p className="text-xs text-stone-500 mt-1 truncate">
                                                    Guru {source.subject} • {source.institution} {experienceText && `• ${experienceText}`}
                                                </p>
                                            </div>

                                            {/* Wadah Kutipan yang bisa diklik */}
                                            <div 
                                                className="relative flex-grow py-1 cursor-pointer group/quote mt-1" 
                                                onClick={() => setActiveQuoteIndex(index)}
                                            >
                                                <p className="text-sm text-stone-600 leading-relaxed line-clamp-4 relative italic before:content-['\201C'] before:text-2xl before:text-stone-300 before:absolute before:-top-2 before:-left-1 pl-4 group-hover/quote:text-stone-800 transition-colors">
                                                    {source.original_text}
                                                </p>
                                                <p className="text-[10px] text-blue-500 font-medium mt-3 opacity-80 group-hover/quote:opacity-100 transition-opacity flex items-center gap-1">
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                    Klik untuk membaca kutipan lengkap
                                                </p>
                                            </div>

                                            <div className="mt-4 pt-3 flex justify-between items-center text-xs font-medium text-stone-400 border-t border-stone-50">
                                                <span>Relevansi Kasus:</span>
                                                <span className="text-stone-700 bg-stone-100 px-2.5 py-1 rounded-md">
                                                    {Math.round(source.similarity * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

            </main>

            {/* Modal Popup Kutipan Lengkap */}
            {activeQuoteIndex !== null && sources[activeQuoteIndex] && (
                <div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in-up cursor-pointer"
                    onClick={() => setActiveQuoteIndex(null)}
                >
                    <div className="bg-white text-stone-800 p-6 md:p-8 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl border border-stone-200">
                        <h5 className="text-xs uppercase font-bold tracking-widest text-stone-400 mb-4 border-b border-stone-100 pb-3 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                            </svg>
                            Kutipan Lengkap
                        </h5>
                        <p className="text-base leading-relaxed italic text-stone-700 font-light">
                            "{sources[activeQuoteIndex].original_text}"
                        </p>
                        <div className="mt-8 text-center">
                            <span className="text-[11px] font-medium text-stone-500 bg-stone-100 px-4 py-2 rounded-full">
                                Klik di mana saja untuk menutup
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}