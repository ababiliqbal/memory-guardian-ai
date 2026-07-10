import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { nama, mapel } = body;

        if (!nama || !mapel) {
            return NextResponse.json(
                { success: false, message: "Data tidak lengkap." },
                { status: 400 }
            );
        }

        const { data, error } = await supabaseAdmin
            .from("educator_sessions")
            .select("id")
            .ilike("educator_name", nama)
            .ilike("subject", mapel);

        if (error) {
            console.error("Kesalahan Supabase:", error);
            throw new Error("Gagal mengecek data di basis data.");
        }

        const exists = data && data.length > 0;

        return NextResponse.json(
            { success: true, exists, sessionIds: exists ? data.map(d => d.id) : [] },
            { status: 200 }
        );
    } catch (error) {
        console.error("Kesalahan Server Internal:", error);
        return NextResponse.json(
            { success: false, message: "Terjadi kesalahan pada server." },
            { status: 500 }
        );
    }
}
