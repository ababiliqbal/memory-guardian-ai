"use client";

import React from "react";
import { useSeniorExtraction } from "./useSeniorExtraction";

export default function SeniorExtractionRoom() {
    const {
        router, isSessionSaved, isChatMode, isLoading, formData, messages, inputText, setInputText,
        isRecording, recordingTime, isTranscribing, isAiTyping, isExtracting,
        modalMessage, setModalMessage, showConfirmEnd, setShowConfirmEnd,
        isFormMounted, messagesEndRef,
        handleInputChange, handleSubmit, toggleRecording, handleSendMessage,
        handleManualEndClick, handleEndSession, formatTime,
        showDuplicatePrompt, setShowDuplicatePrompt, duplicateSessionIds, proceedWithSubmission
    } = useSeniorExtraction();

    // Evaluasi kelengkapan sesi berdasarkan jumlah interaksi
    const userMessageCount = messages.filter((m) => m.sender === "user").length;
    const isSessionComplete = userMessageCount >= 10 && !isAiTyping;

    return (
        <>
            {/* ==========================================
                BLOK 1: ANTARMUKA RUANG OBROLAN (CHAT MODE)
                ========================================== */}
            {isChatMode ? (
                <main className="min-h-screen flex flex-col bg-[#f8f9fa]">

                    {/* Header Section */}
                    <header className="fixed top-0 w-full bg-[#f8f9fa] border-b border-gray-200 p-4 flex justify-between items-center z-10">
                        <div>
                            <h1 className="text-xl font-bold text-[#14296a]">Memory Guardian AI</h1>
                        </div>
                        <button
                            onClick={handleManualEndClick}
                            disabled={isExtracting}
                            className="flex items-center gap-2 bg-[#e9ecef] hover:bg-gray-200 px-4 py-1.5 rounded-full transition-colors disabled:opacity-50"
                            title="Akhiri Sesi"
                        >
                            <span className={`w-2 h-2 rounded-full animate-pulse ${isExtracting ? 'bg-red-500' : 'bg-[#00c853]'}`}></span>
                            <span className="text-sm font-semibold text-gray-700">
                                {isExtracting ? "Menyimpan Data..." : "Akhiri Sesi Ekstraksi"}
                            </span>
                        </button>
                    </header>

                    {/* Chat Canvas Section */}
                    <div className="flex-1 w-full max-w-3xl mx-auto pt-24 pb-32 px-4 space-y-6">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[85%] p-4 rounded-xl shadow-sm ${msg.sender === "user" ? "bg-[#e2e2e2] text-[#2c3e50] rounded-br-none" : "bg-[#102a71] text-white rounded-bl-none"}`}>
                                    <p className="leading-relaxed text-[15px]">{msg.text}</p>
                                </div>
                            </div>
                        ))}

                        {/* AI Typing Indicator */}
                        {isAiTyping && (
                            <div className="flex justify-start">
                                <div className="bg-[#102a71] px-4 py-3.5 rounded-xl rounded-bl-none shadow-sm flex items-center gap-1.5 w-fit">
                                    <div className="w-2 h-2 bg-gray-200 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-200 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-200 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Bottom Input & Control Section */}
                    <div className="fixed bottom-0 w-full bg-[#f8f9fa] p-4 pb-6 border-t border-gray-200">
                        <div className="max-w-3xl mx-auto flex flex-col gap-2">

                            {/* Recording & Transcribing Indicators */}
                            {isRecording && (
                                <div className="flex items-center gap-2 text-red-600 text-sm font-medium animate-pulse ml-2">
                                    <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                                    Merekam... Sisa Waktu: {formatTime(recordingTime)}
                                </div>
                            )}
                            {isTranscribing && (
                                <div className="text-gray-500 text-sm font-medium animate-pulse ml-2">
                                    Menyalin suara ke teks...
                                </div>
                            )}

                            {/* Dynamic Control Area: Input Textarea OR Completion Button */}
                            {isSessionComplete ? (
                                <div className="flex justify-center py-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <button
                                        onClick={handleEndSession}
                                        disabled={isExtracting}
                                        className="w-full max-w-md bg-[#102a71] text-white text-[16px] font-semibold py-4 rounded-[24px] hover:bg-[#0b1c4f] shadow-lg transition-all disabled:opacity-50 flex justify-center items-center gap-3"
                                    >
                                        {isExtracting ? (
                                            <>
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                Menyimpan Kearifan Anda...
                                            </>
                                        ) : (
                                            "Simpan Permanen & Akhiri Sesi"
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-end gap-3">
                                    <div className="flex-1 flex items-end bg-white border border-gray-300 rounded-[24px] px-5 py-2 shadow-sm focus-within:ring-2 focus-within:ring-[#102a71]">
                                        <textarea
                                            id="chat-input"
                                            value={inputText}
                                            onChange={(e) => setInputText(e.target.value)}
                                            placeholder="Ketik atau ucapkan jawaban Anda..."
                                            className="flex-1 bg-transparent focus:outline-none text-gray-700 py-1.5 max-h-[120px] resize-none overflow-y-auto leading-relaxed"
                                            rows={1}
                                            disabled={isRecording || isTranscribing || isAiTyping || isExtracting}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }}
                                        />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={!inputText.trim() || isRecording || isTranscribing || isAiTyping || isExtracting}
                                            className="p-1 ml-2 mb-0.5 text-[#102a71] hover:text-[#0b1c4f] disabled:opacity-50 transition-colors flex-shrink-0"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.125A59.769 59.769 0 0121.485 12 59.768 59.768 0 013.27 20.875L5.999 12Zm0 0h7.5" />
                                            </svg>
                                        </button>
                                    </div>

                                    <button
                                        onClick={toggleRecording}
                                        disabled={isTranscribing || isExtracting}
                                        className={`p-3.5 rounded-full flex-shrink-0 transition-all shadow-md ${isRecording ? "bg-red-500 text-white hover:bg-red-600" : "bg-[#f5a623] text-white hover:bg-[#e0961d]"}`}
                                        title={isRecording ? "Hentikan Rekaman" : "Mulai Rekam Suara"}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                            <path d="M8.25 4.5a3.75 3.75 0 1 1 7.5 0v8.25a3.75 3.75 0 1 1-7.5 0V4.5Z" />
                                            <path d="M6 10.5a.75.75 0 0 1 .75.75v1.5a5.25 5.25 0 1 0 10.5 0v-1.5a.75.75 0 0 1 1.5 0v1.5a6.751 6.751 0 0 1-6 6.85v2.65h2.25a.75.75 0 0 1 0 1.5h-6a.75.75 0 0 1 0-1.5h2.25v-2.65a6.751 6.751 0 0 1-6-6.85v-1.5a.75.75 0 0 1 .75-.75Z" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Manual End Session Confirmation Modal */}
                    {showConfirmEnd && (
                        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                            <div className="bg-[#1f2937] w-full max-w-sm rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col">
                                <div className="relative z-10">
                                    <h3 className="font-sans font-semibold text-lg text-white mb-3 tracking-wide">
                                        Konfirmasi Akhiri Sesi
                                    </h3>
                                    <p className="text-gray-300 text-[15px] leading-relaxed mb-6">
                                        Apakah Anda yakin ingin mengakhiri sesi wawancara ini sekarang?
                                    </p>
                                    <div className="flex justify-end gap-3">
                                        <button
                                            onClick={() => setShowConfirmEnd(false)}
                                            className="bg-transparent border border-gray-500 hover:bg-gray-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            onClick={() => {
                                                setShowConfirmEnd(false);
                                                handleEndSession();
                                            }}
                                            className="bg-[#102a71] hover:bg-[#1a388a] text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm"
                                        >
                                            Ya, Akhiri
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            ) : (

                /* ==========================================
                   BLOK 2: ANTARMUKA METADATA (FORM MODE)
                   ========================================== */
                <main className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 bg-[#fcfdfd]">
                    <div className={`w-full max-w-2xl bg-white p-8 md:p-12 rounded-2xl shadow-[0_8px_30px_rgb(15,23,42,0.06)] border border-slate-100 transition-all duration-1000 transform ${isFormMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
                        <div className="mb-10">
                            <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Persetujuan & Profil</h1>
                            <p className="text-slate-500 text-[15px] leading-relaxed">Mohon lengkapi data berikut agar AI dapat menyesuaikan konteks wawancara dengan kedalaman pengalaman Anda.</p>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-7">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2.5">
                                    <label className="text-sm font-semibold text-slate-700">Jenjang Pendidikan</label>
                                    <input type="text" value="SMK / Sederajat" readOnly className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium cursor-not-allowed select-none focus:outline-none" />
                                </div>
                                <div className="space-y-2.5">
                                    <label className="text-sm font-semibold text-slate-700">Lama Mengajar (Tahun)</label>
                                    <input type="number" name="lamaMengajar" min="1" max="60" required value={formData.lamaMengajar} onChange={handleInputChange} placeholder="Misal: 15" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors text-slate-700" />
                                </div>
                            </div>
                            <div className="space-y-2.5">
                                <label className="text-sm font-semibold text-slate-700">Nama Lengkap (Tanpa Gelar)</label>
                                <input type="text" name="nama" required value={formData.nama} onChange={handleInputChange} placeholder="Ketik nama panggilan atau nama lengkap Anda" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors text-slate-700" />
                                <p className="text-xs text-slate-400 mt-1">Sistem hanya menerima abjad (huruf) untuk kolom ini.</p>
                            </div>
                            <div className="space-y-2.5">
                                <label className="text-sm font-semibold text-slate-700">Mata Pelajaran Spesifik</label>
                                <input type="text" name="mapel" required value={formData.mapel} onChange={handleInputChange} placeholder="Misal: Basis Data, Pemrograman Web, dll." className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors text-slate-700" />
                            </div>
                            <hr className="border-slate-100 my-8" />
                            <div className="flex items-start gap-4 p-5 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                <input type="checkbox" name="consent" id="consent" checked={formData.consent} onChange={handleInputChange} className="mt-1 w-5 h-5 text-blue-600 bg-white border-slate-300 rounded cursor-pointer focus:ring-blue-500" />
                                <label htmlFor="consent" className="text-[15px] text-slate-700 leading-relaxed cursor-pointer select-none">
                                    Saya secara sadar bersedia membagikan pengalaman mengajar saya. Saya memahami bahwa data teks dan suara yang saya berikan akan diolah oleh kecerdasan buatan untuk membantu generasi pendidik muda di masa depan.
                                </label>
                            </div>
                            <button type="submit" disabled={isLoading || !formData.consent} className="w-full px-6 py-4 mt-6 bg-[#0f172a] text-white text-[17px] font-semibold rounded-xl shadow-md hover:bg-[#1e293b] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2">
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Memproses Data...
                                    </>
                                ) : "Mulai Wawancara"}
                            </button>
                        </form>
                    </div>
                </main>
            )}

            {/* ==========================================
                BLOK 3: MODAL UNIVERSAL (GLOBAL STATE)
                ========================================== */}
            {modalMessage && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-[#1f2937] w-full max-w-sm rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col">
                        <div className="relative z-10">
                            <h3 className="font-sans font-semibold text-lg text-white mb-3 tracking-wide">
                                Notifikasi Sistem
                            </h3>
                            <p className="text-gray-300 text-[15px] leading-relaxed mb-6">
                                {modalMessage}
                            </p>
                            <div className="flex justify-end">
                                <button
                                    onClick={() => {
                                        setModalMessage(null);
                                        // Navigasi ke portal hanya jika sesi benar-benar telah selesai dan tersimpan
                                        if (isSessionSaved) {
                                            sessionStorage.removeItem("sessionId");
                                            router.push("/");
                                        }
                                    }}
                                    className="bg-[#102a71] hover:bg-[#1a388a] text-white px-6 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#102a71] focus:ring-offset-2 focus:ring-offset-[#1f2937]"
                                >
                                    Oke
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Duplikat Data */}
            {showDuplicatePrompt && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-[#1f2937] w-full max-w-sm rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col">
                        <div className="relative z-10">
                            <h3 className="font-sans font-semibold text-lg text-white mb-3 tracking-wide">
                                Data Sudah Ada
                            </h3>
                            <p className="text-gray-300 text-[15px] leading-relaxed mb-6">
                                Data dengan nama dan mata pelajaran ini sudah ada. Apakah Anda ingin melanjutkan? Jika melanjutkan, data sebelumnya akan dihapus dan digantikan dengan data baru.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowDuplicatePrompt(false)}
                                    className="bg-transparent border border-gray-500 hover:bg-gray-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
                                >
                                    Tidak
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDuplicatePrompt(false);
                                        proceedWithSubmission(duplicateSessionIds);
                                    }}
                                    className="bg-[#102a71] hover:bg-[#1a388a] text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm"
                                >
                                    Lanjutkan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}