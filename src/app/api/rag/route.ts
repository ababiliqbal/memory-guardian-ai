import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabase";
import { InferenceClient } from "@huggingface/inference";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const hf = new InferenceClient(process.env.HF_TOKEN);

export async function POST(req: Request) {
    try {
        const { query } = await req.json();

        if (!query) {
            return NextResponse.json(
                { success: false, message: "Kueri permasalahan tidak boleh kosong." },
                { status: 400 }
            );
        }

        // ==========================================
        // TUGAS 1: QUERY EMBEDDING
        // ==========================================
        const embeddingOutput = await hf.featureExtraction({
            model: "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
            inputs: query,
            provider: "hf-inference",
        });

        if (!embeddingOutput) {
            throw new Error("Gagal mengonversi kueri Anda menjadi format matriks vektor.");
        }

        const queryEmbedding = Array.isArray(embeddingOutput[0]) ? embeddingOutput[0] : embeddingOutput;

        // ==========================================
        // TUGAS 2: VECTOR RETRIEVAL (Pemotongan Threshold)
        // ==========================================
        const { data: matchedDocuments, error: rpcError } = await supabaseAdmin.rpc(
            "match_tacit_knowledge",
            {
                query_embedding: queryEmbedding,
                // PERBAIKAN 1: Threshold dinaikkan drastis. Hanya dokumen dengan kemiripan minimal 50% yang diloloskan ke tahap AI.
                match_threshold: 0.5,
                match_count: 3,
            }
        );

        if (rpcError) {
            console.error("Kesalahan Pencarian RPC:", rpcError);
            throw new Error("Gagal menelusuri basis data kearifan institusi.");
        }

        if (!matchedDocuments || matchedDocuments.length === 0) {
            return NextResponse.json({
                success: true,
                synthesizedResponse: "Mohon maaf, saat ini sistem belum menemukan arsip pengalaman pendidik senior yang relevan dengan kendala ini.",
                sources: []
            }, { status: 200 });
        }

        // ==========================================
        // TUGAS 3: GENERATIVE SYNTHESIS (Refaktor Prompt)
        // ==========================================
        const contextString = matchedDocuments
            .map((doc: any, index: number) => `Sumber ${index + 1} (${doc.educator_name}, Guru ${doc.subject}, ${doc.institution}):\n"${doc.original_text}"`)
            .join("\n\n");

        const geminiKeysString = process.env.GEMINI_API_KEYS;
        if (!geminiKeysString) {
            throw new Error("Kunci API GEMINI_API_KEYS tidak ditemukan.");
        }
        const geminiKeys = geminiKeysString.split(",").map(key => key.trim()).filter(key => key.length > 0);
        if (geminiKeys.length === 0) {
            throw new Error("Format GEMINI_API_KEYS kosong atau tidak valid.");
        }

        // PERBAIKAN 2: Arsitektur Prompt Baru dengan 3 Skenario Ketat
        const systemInstruction = `Anda adalah 'Memory Guardian AI', asisten pedagogis eksklusif. Tugas Anda adalah memberikan solusi taktis HANYA berdasarkan konteks pengalaman guru senior yang diberikan.

    ATURAN KETAT (ZERO HALLUCINATION):
    1. KESESUAIAN TOTAL: Jika konteks sangat relevan, formulasikan jawaban ke dalam SATU paragraf utuh yang preskriptif, padat (3-5 kalimat).
    2. KESESUAIAN PARSIAL: Jika konteks HANYA SESUAI SEBAGIAN dengan pertanyaan, rangkum HANYA bagian yang relevan tersebut. Di kalimat terakhir, nyatakan secara jujur bahwa untuk aspek lainnya belum ada catatan taktis dari para senior. JANGAN mengarang solusi tambahan.
    3. PENOLAKAN (TIDAK RELEVAN): Jika konteks yang diberikan SAMA SEKALI TIDAK menjawab inti permasalahan, Anda DILARANG memaksakan jawaban. Anda WAJIB merespons HANYA dengan kode ini: [TIDAK_ADA_KORELASI]. Dilarang keras menambahkan teks apapun selain kode tersebut.

    === KONTEKS PENGALAMAN SENIOR TERVALIDASI ===
    ${contextString}
    =============================================`;

        const langchainMessages = [
            new SystemMessage({ content: systemInstruction }),
            new HumanMessage({ content: `Pertanyaan Guru Muda: ${query}` })
        ];

        let responseText = null;
        let lastError = null;

        for (let i = 0; i < geminiKeys.length; i++) {
            const currentKey = geminiKeys[i];

            try {
                const llm = new ChatGoogleGenerativeAI({
                    model: "gemini-2.5-flash",
                    apiKey: currentKey,
                    temperature: 0.1,
                    maxRetries: 0, // PENTING: Wajib 0 agar tidak nyangkut saat kena limit
                });

                const response = await llm.invoke(langchainMessages);

                responseText = typeof response.content === 'string'
                    ? response.content
                    : JSON.stringify(response.content);

                break; // Hentikan perulangan jika berhasil

            } catch (error: any) {
                console.warn(`[Rotasi API RAG] Kunci Gemini ke-${i + 1} gagal memproses. Beralih ke kunci berikutnya...`);
                lastError = error;
            }
        }

        if (!responseText) {
            console.error("Semua kunci Gemini mengalami limit atau gagal total:", lastError);
            throw new Error("Lalu lintas sistem AI sedang tinggi. Mohon tunggu beberapa saat dan coba lagi.");
        }

        // ==========================================
        // PERBAIKAN 3: Logika Pemutusan Visibilitas (Kartu Hantu)
        // ==========================================
        let finalResponse = responseText;
        let finalSources = matchedDocuments;

        // Memeriksa apakah AI mengibarkan "bendera putih"
        if (responseText.includes("[TIDAK_ADA_KORELASI]")) {
            finalResponse = "Mohon maaf, meskipun sistem menemukan beberapa catatan yang memiliki kemiripan kata, konteks dari kearifan tersebut tidak relevan dengan inti permasalahan Anda. Kami tidak akan memaksakan solusi yang tidak tervalidasi.";
            finalSources = []; // Membunuh array sumber agar kartu tidak di-render di frontend
        }

        return NextResponse.json({
            success: true,
            synthesizedResponse: finalResponse,
            sources: finalSources
        }, { status: 200 });

    } catch (error: any) {
        console.error("Kesalahan API RAG:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Terjadi kegagalan komputasi pada mesin sintesis." },
            { status: 500 }
        );
    }
}