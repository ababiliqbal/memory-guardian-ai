import { NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";

const hf = new InferenceClient(process.env.HF_TOKEN);

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as Blob;

        if (!file) {
            return NextResponse.json(
                { success: false, message: "Fail audio tidak ditemukan." },
                { status: 400 }
            );
        }


        const output = await hf.automaticSpeechRecognition({
            data: file,
            model: "openai/whisper-large-v3",
            provider: "hf-inference",
        });

        if (!output || !output.text) {
            throw new Error("Hugging Face tidak mengembalikan teks transkripsi.");
        }

        return NextResponse.json({ success: true, text: output.text.trim() }, { status: 200 });
    } catch (error: any) {
        console.error("Kesalahan Transkripsi HF API:", error);
        return NextResponse.json(
            { success: false, message: error.message || "Gagal memproses audio via Hugging Face." },
            { status: 500 }
        );
    }
}