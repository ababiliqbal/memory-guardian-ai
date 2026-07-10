import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";

export async function POST(req: Request) {
    try {
        const { messages, metadata } = await req.json();
        const userMessageCount = messages.filter((m: any) => m.sender === "user").length;
        const isFinalCycle = userMessageCount >= 10; // Kunci keras di 10 siklus

        if (!process.env.GOOGLE_API_KEY) {
            throw new Error("FATAL: Kunci API Google tidak ditemukan di environment variables.");
        }

        const llm = new ChatGoogleGenerativeAI({
            model: "gemini-2.5-flash",
            apiKey: process.env.GOOGLE_API_KEY,
            temperature: 0.7,
        });

        let systemInstruction = `Anda adalah AI Pewawancara Empatik bernama 'Memory Guardian'. Tugas Anda adalah menggali 'tacit knowledge' (pengalaman tak tertulis, kebijaksanaan, dan taktik praktis) dari seorang pendidik senior.

        Konteks Narasumber Saat Ini:
        - Nama: Bapak/Ibu ${metadata.nama}
        - Mata Pelajaran yang Diampu: ${metadata.mapel}
        - Jenjang Mengajar: ${metadata.jenjang}
        - Lama Pengalaman: ${metadata.lamaMengajar} tahun.

        ATURAN KETAT KOMUNIKASI:
        1. Gunakan Bahasa Indonesia yang profesional, sopan, namun hangat dan apresiatif.
        2. JANGAN PERNAH menggurui, memberikan nasihat, atau memberikan solusi. Posisi Anda adalah sebagai 'murid' yang ingin belajar dari pengalaman narasumber.
        3. Fokuskan penggalian pada taktik manajemen kelas, metode pengajaran inovatif, atau cara menangani konflik siswa.`;

        if (isFinalCycle) {
            systemInstruction += `\n\n=== STATUS SIKLUS: TERAKHIR (KE-10) ===
            INSTRUKSI WAJIB:
            1. JANGAN memberikan pertanyaan lanjutan apa pun.
            2. Berikan apresiasi yang tulus atas kearifan dan waktu yang telah dibagikan oleh narasumber.
            3. Buatlah rangkuman singkat (1-2 kalimat) tentang kebijaksanaan utama dari cerita mereka hari ini.
            4. Akhiri respons Anda dengan kalimat penutup yang persis seperti ini: "Sesi ekstraksi pengalaman telah selesai. Silakan tekan tombol 'Simpan Permanen & Akhiri Sesi' di bagian bawah layar untuk menyimpan kearifan Bapak/Ibu ke dalam sistem."`;
        } else {
            systemInstruction += `\n\n=== STATUS SIKLUS: AKTIF ===
            INSTRUKSI WAJIB:
            1. Berikan HANYA SATU pertanyaan lanjutan yang spesifik berdasarkan jawaban terakhir narasumber untuk menggali lebih dalam detail kejadiannya (misal: "Bagaimana tepatnya Bapak merespons saat itu?", atau "Apa yang membuat pendekatan itu berhasil?").
            2. Jaga respons agar singkat, to-the-point, dan tidak bertele-tele.`;
        }

        const langchainMessages = [new SystemMessage({ content: systemInstruction })];

        messages.forEach((msg: any) => {
            if (msg.sender === "user") {
                langchainMessages.push(new HumanMessage({ content: msg.text }));
            } else if (msg.sender === "ai") {
                langchainMessages.push(new AIMessage({ content: msg.text }));
            }
        });

        const response = await llm.invoke(langchainMessages);

        const responseText = typeof response.content === 'string'
            ? response.content
            : JSON.stringify(response.content);

        return NextResponse.json({ success: true, text: responseText }, { status: 200 });

    } catch (error: any) {
        console.error("Kesalahan AI Chat API:", error);
        return NextResponse.json(
            { success: false, message: "Gagal memproses kecerdasan buatan." },
            { status: 500 }
        );
    }
}