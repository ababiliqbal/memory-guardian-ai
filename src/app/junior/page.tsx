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

    // Ref untuk mengatur tinggi textarea secara dinamis (Anti-Truncation)
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Fungsi peregangan otomatis (auto-resize) textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [query]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        // Reset state sebelum pencarian baru
        setIsLoading(true);
        setRagResult(null);
        setSources([]);
        setErrorMsg(null);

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
            } else {
                setErrorMsg(data.message || "Gagal mendapatkan solusi dari sistem.");
            }
        } catch (error) {
            setErrorMsg("Koneksi terputus. Gagal menghubungi mesin sintesis AI.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-200 pb-20">
            {/* Header Minimalis */}
            <header className="px-6 py-5 border-b border-gray-200 bg-white flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <h1 className="text-xl font-bold tracking-tight text-gray-800">
                    Memory Guardian <span className="text-blue-600">AI</span>
                </h1>
                <button
                    onClick={() => router.push("/")}
                    className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
                >
                    Kembali ke Portal
                </button>
            </header>

            {/* Main Content Area */}
            <main className="max-w-4xl mx-auto px-6 py-12 md:py-16 flex flex-col items-center">

                {/* Judul & Instruksi */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Ruang Sintesis Pedagogis</h2>
                    <p className="text-gray-600 max-w-xl mx-auto leading-relaxed">
                        Ceritakan kendala spesifik yang Anda hadapi di ruang kelas. AI kami akan mencari solusi taktis dari pengalaman para pendidik senior yang telah melewati masalah serupa.
                    </p>
                </div>

                {/* Natural Language Search Bar */}
                <form onSubmit={handleSearch} className="w-full relative flex flex-col items-end group">
                    <div className="w-full relative shadow-sm rounded-2xl bg-white border border-gray-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all duration-200 overflow-hidden">
                        <textarea
                            ref={textareaRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Contoh: Bagaimana cara menangani siswa kelas 11 yang sering mengantuk saat pelajaran di jam siang?"
                            className="w-full bg-transparent p-5 text-gray-800 text-lg md:text-xl placeholder:text-gray-400 focus:outline-none resize-none overflow-hidden min-h-[120px]"
                            rows={1}
                        />
                    </div>

                    {/* Pesan Error Jika Ada */}
                    {errorMsg && (
                        <p className="w-full mt-3 text-red-500 text-sm font-medium text-left">
                            {errorMsg}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={!query.trim() || isLoading}
                        className="mt-5 px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <span className="animate-pulse">Menyintesis Solusi...</span>
                        ) : (
                            "Temukan Solusi"
                        )}
                    </button>
                </form>

                {/* RAG Output Block */}
                {ragResult && (
                    <div className="w-full mt-12 animate-fade-in-up">
                        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
                                Solusi Taktis (Hasil Sintesis AI)
                            </h3>
                            <p className="text-gray-800 leading-relaxed text-lg whitespace-pre-wrap">
                                {ragResult}
                            </p>
                        </div>
                    </div>
                )}

                {/* Wisdom Source Cards */}
                {sources.length > 0 && (
                    <div className="w-full mt-10 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-5 pl-2">
                            Sumber Kearifan Tervalidasi
                        </h3>

                        {/* Grid Layout Horizontal */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {sources.map((source, index) => (
                                <div
                                    key={source.id || index}
                                    className="bg-gray-50/70 p-5 rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-sm transition-all flex flex-col"
                                >
                                    <div className="mb-3 border-b border-gray-200 pb-3">
                                        <h4 className="font-semibold text-gray-800 truncate" title={source.educator_name}>
                                            {source.educator_name}
                                        </h4>
                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                            Guru {source.subject} • {source.institution}
                                        </p>
                                    </div>

                                    {/* Cuplikan Teks Asli (Line Clamp 4 untuk kerapian) */}
                                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-4 flex-grow italic">
                                        "{source.original_text}"
                                    </p>

                                    <div className="mt-4 pt-3 flex justify-between items-center text-xs font-medium text-gray-400">
                                        <span>Akurasi Relevansi:</span>
                                        <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                            {Math.round(source.similarity * 100)}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}