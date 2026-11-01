import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabase";
import { InferenceClient } from "@huggingface/inference";

const hf = new InferenceClient(process.env.HF_TOKEN);

export async function POST(req: Request) {
    try {
        const { sessionId, metadata, messages } = await req.json();

        const userWisdom = messages
            .filter((m: any) => m.sender === "user")
            .map((m: any) => m.text)
            .join("\n\n");

        if (!userWisdom) {
            return NextResponse.json(
                { success: false, message: "Tidak ada pengalaman yang dibagikan untuk disimpan." },
                { status: 400 }
            );
        }

        const contentToStore = `Profil Pendidik: ${metadata.nama}, Guru ${metadata.mapel}, Jenjang ${metadata.jenjang} (${metadata.lamaMengajar} tahun pengalaman).\n\nPengalaman & Taktik:\n${userWisdom}`;

        const output = await hf.featureExtraction({
            model: "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
            inputs: contentToStore,
            provider: "hf-inference",
        });

        if (!output) {
            throw new Error("Gagal menghasilkan matriks angka dari ekosistem Hugging Face.");
        }

        // Normalisasi struktur matriks. SDK HF kadang mereturn array 2D, pgvector butuh array 1D (flat float).
        const embeddingVector = Array.isArray(output[0]) ? output[0] : output;

        // 3. Penyisipan Permanen ke Supabase pgvector
        // Hapus data lama dengan session_id yang sama untuk memperbarui (jika ada)
        await supabaseAdmin.from("tacit_knowledge").delete().eq("session_id", sessionId);

        const { error } = await supabaseAdmin
            .from("tacit_knowledge")
            .insert([
                {
                    session_id: sessionId,
                    educator_name: metadata.nama,
                    subject: metadata.mapel,
                    institution: metadata.jenjang,
                    original_text: userWisdom,
                    content: contentToStore,
                    embedding: embeddingVector,
                },
            ]);

        if (error) {
            console.error("Kegagalan Injeksi Basis Data:", error);
            throw new Error("Gagal mengarsipkan pengetahuan ke dalam memori institusi.");
        }

        return NextResponse.json(
            { success: true, message: "Kearifan pedagogis berhasil diekstraksi dan disimpan secara permanen." },
            { status: 200 }
        );
    } catch (error: any) {
        console.error("Kegagalan Pipeline Ekstraksi API:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Terjadi galat komputasi pada server ekstraksi." },
            { status: 500 }
        );
    }
}