"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  // State untuk mencegah pengguna mengklik tombol berkali-kali saat API sedang memproses
  const [isLoading, setIsLoading] = useState(false);

  // Fungsi Logika Transisi Sesi untuk Pendidik Senior 
  const handleBagikanPengalaman = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/session", {
        method: "POST",
      });
      const result = await response.json();

      if (result.success) {
        // Menyimpan Session ID ke sessionStorage. 
        sessionStorage.setItem("sessionId", result.data.sessionId);

        // Mengarahkan pendidik senior ke ruang ekstraksi secara mulus
        router.push("/senior");
      } else {
        console.error("Gagal membuat sesi:", result.message);
        alert("Gagal menginisialisasi sesi. Silakan coba lagi.");
      }
    } catch (error) {
      console.error("Kesalahan jaringan:", error);
      alert("Gagal terhubung ke server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fungsi Transisi untuk Guru Muda 
  const handleCariSolusi = () => {
    router.push("/junior");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-4xl space-y-12 transition-all duration-500 ease-in-out opacity-100 translate-y-0">

        <div className="space-y-6">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900">
            Memory Guardian AI
          </h1>
          <p className="text-xl md:text-3xl font-medium text-gray-500 max-w-2xl mx-auto italic">
            "When teachers retire, their wisdom should not."
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
          {/* Tombol Narasumber Senior */}
          <button
            onClick={handleBagikanPengalaman}
            disabled={isLoading}
            className="w-full sm:w-auto px-10 py-5 bg-gray-900 text-white text-lg font-semibold rounded-xl shadow-lg hover:bg-gray-800 hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? "Menyiapkan Ruang..." : "Bagikan Pengalaman"}
          </button>


          <button
            onClick={handleCariSolusi}
            className="w-full sm:w-auto px-10 py-5 bg-white text-gray-900 text-lg font-semibold rounded-xl shadow-md border border-gray-200 hover:bg-gray-50 hover:shadow-lg transition-all"
          >
            Cari Solusi Pedagogis
          </button>
        </div>

      </div>
    </main>
  );
}