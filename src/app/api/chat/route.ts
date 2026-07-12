import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage, AIMessage } from "@langchain/core/messages";

export const maxDuration = 60;

export async function POST(req: Request) {
    try {
        const { messages, metadata } = await req.json();
        const userMessageCount = messages.filter((m: any) => m.sender === "user").length;
        const isFinalCycle = userMessageCount >= 10;

        const geminiKeysString = process.env.GEMINI_API_KEYS;
        if (!geminiKeysString) {
            throw new Error("FATAL: Kunci API GEMINI_API_KEYS tidak ditemukan di environment variables.");
        }

        const geminiKeys = geminiKeysString.split(",").map(key => key.trim()).filter(key => key.length > 0);

        if (geminiKeys.length === 0) {
            throw new Error("FATAL: Format GEMINI_API_KEYS kosong atau tidak valid.");
        }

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

        const langchainMessages: (SystemMessage | HumanMessage | AIMessage)[] = [new SystemMessage({ content: systemInstruction })];

        messages.forEach((msg: any) => {
            if (msg.sender === "user") {
                langchainMessages.push(new HumanMessage({ content: msg.text }));
            } else if (msg.sender === "ai") {
                langchainMessages.push(new AIMessage({ content: msg.text }));
            }
        });

        let responseText = null;
        let lastError = null;

        for (let i = 0; i < geminiKeys.length; i++) {
            const currentKey = geminiKeys[i];

            try {
                const llm = new ChatGoogleGenerativeAI({
                    model: "gemini-2.5-flash",
                    apiKey: currentKey,
                    temperature: 0.7,
                    maxRetries: 0,
                });

                const response = await llm.invoke(langchainMessages);

                responseText = typeof response.content === 'string'
                    ? response.content
                    : JSON.stringify(response.content);

                break;

            } catch (error: any) {
                console.warn(`[Rotasi API] Kunci Gemini ke-${i + 1} gagal memproses. Beralih ke kunci berikutnya...`);
                lastError = error;
            }
        }

        if (!responseText) {
            console.error("Semua kunci Gemini mengalami limit atau gagal total:", lastError);
            return NextResponse.json(
                { success: false, message: "Lalu lintas sistem AI sedang tinggi. Mohon tunggu beberapa saat dan coba lagi." },
                { status: 500 }
            );
        }
        return NextResponse.json({ success: true, text: responseText }, { status: 200 });

    } catch (error: any) {
        console.error("Kesalahan Sistem AI API:", error);
        return NextResponse.json(
            { success: false, message: "Gagal memproses kecerdasan buatan." },
            { status: 500 }
        );
    }
}