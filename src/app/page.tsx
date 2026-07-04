"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [displayedText, setDisplayedText] = useState("");

  const fullText = '"When teachers retire, their wisdom should not."';

  useEffect(() => {
    // Memberikan sedikit jeda untuk memicu transisi CSS saat render pertama kali
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    let currentIndex = 0;
    const typingDelay = 1500; // tunggu 1.5 detik (sampai tombol selesai muncul)
    const typingSpeed = 40; // kecepatan per karakter (ms)

    const timeout = setTimeout(() => {
      const interval = setInterval(() => {
        if (currentIndex < fullText.length) {
          setDisplayedText(fullText.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(interval);
        }
      }, typingSpeed);

      return () => clearInterval(interval);
    }, typingDelay);

    return () => clearTimeout(timeout);
  }, [isMounted]);

  const handleBagikanPengalaman = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/session", { method: "POST" });
      const result = await response.json();
      if (result.success) {
        sessionStorage.setItem("sessionId", result.data.sessionId);
        router.push("/senior");
      } else {
        console.error("Gagal membuat sesi:", result.message);
        setModalMessage("Gagal menginisialisasi sesi. Silakan coba lagi.");
      }
    } catch (error) {
      console.error("Kesalahan jaringan:", error);
      setModalMessage("Gagal terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCariSolusi = () => {
    router.push("/junior");
  };

  return (
    <main className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-white overflow-hidden">
      {/* Main Content Container with Staggered Entrance */}
      <div className="relative z-10 max-w-4xl w-full flex flex-col items-center text-center space-y-10">
        
        {/* Badge */}
        <div 
          className={`px-4 py-1.5 rounded-full border border-slate-200 bg-white/60 backdrop-blur-sm text-sm font-semibold text-slate-800 shadow-sm transition-all duration-1000 transform ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          style={{ transitionDelay: "100ms" }}
        >
          Pedagogical Archive & Synthesis
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-6">
          <h1 
            className={`text-5xl md:text-7xl font-extrabold tracking-tight text-[#0f172a] leading-tight transition-all duration-1000 transform ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ transitionDelay: "200ms" }}
          >
            Memory Guardian <span className="text-blue-700 drop-shadow-sm">AI</span>
          </h1>
          
          <div 
            className={`text-xl md:text-2xl font-serif text-slate-700 max-w-2xl mx-auto italic leading-relaxed min-h-[3rem] flex items-center justify-center transition-all duration-1000 transform ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
            style={{ transitionDelay: "300ms" }}
          >
            <p>
              {displayedText}
              <span className={`inline-block w-[2px] h-[1em] bg-slate-400 ml-1 align-middle transition-opacity duration-300 ${isMounted ? "opacity-100" : "opacity-0"} ${displayedText.length === fullText.length ? 'animate-pulse' : ''}`}></span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div 
          className={`flex flex-col sm:flex-row items-center justify-center gap-5 pt-8 w-full transition-all duration-1000 transform ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          style={{ transitionDelay: "450ms" }}
        >
          {/* Tombol Narasumber Senior (Primary) */}
          <button
            onClick={handleBagikanPengalaman}
            disabled={isLoading}
            className="group relative w-full sm:w-auto px-10 py-4 bg-[#0f172a] text-white text-[17px] font-semibold rounded-xl shadow-[0_8px_30px_rgb(15,23,42,0.15)] hover:bg-[#1e293b] hover:shadow-[0_8px_30px_rgb(15,23,42,0.25)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <div className="flex items-center justify-center gap-3">
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Menyiapkan Ruang...
                </>
              ) : (
                <>
                  <span>Bagikan Pengalaman</span>
                </>
              )}
            </div>
          </button>

          {/* Tombol Guru Muda (Secondary) */}
          <button
            onClick={handleCariSolusi}
            className="group w-full sm:w-auto px-10 py-4 bg-white/80 backdrop-blur-md text-[#0f172a] text-[17px] font-semibold rounded-xl shadow-sm border border-slate-200 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-3"
          >
            <span>Cari Solusi Pedagogis</span>
          </button>
        </div>

      </div>

      {/* Modal Notifikasi Universal */}
      {modalMessage && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#1f2937] w-full max-w-sm rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col text-left">
            <div className="relative z-10">
              <h3 className="font-sans font-semibold text-lg text-white mb-3 tracking-wide">
                Notifikasi
              </h3>
              <p className="text-gray-300 text-[15px] leading-relaxed mb-6">
                {modalMessage}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setModalMessage(null)}
                  className="bg-[#102a71] hover:bg-[#1a388a] text-white px-6 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#102a71] focus:ring-offset-2 focus:ring-offset-[#1f2937]"
                >
                  Oke
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}