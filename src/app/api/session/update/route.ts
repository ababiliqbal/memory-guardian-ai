import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { sessionId, jenjang, nama, mapel, lamaMengajar } = body;

        if (!sessionId || !jenjang || !nama || !mapel || !lamaMengajar) {
            return NextResponse.json(
                { success: false, message: "Data metadata tidak lengkap." },
                { status: 400 }
            );
        }

        const { error } = await supabaseAdmin
            .from("educator_sessions")
            .upsert([
                {
                    id: sessionId,
                    has_consented: true,
                    institution: jenjang,
                    educator_name: nama,
                    subject: mapel,
                    years_of_experience: parseInt(lamaMengajar),
                },
            ]);

        if (error) {
            console.error("Kesalahan Supabase:", error);
            throw new Error("Gagal menyimpan data ke basis data.");
        }

        return NextResponse.json(
            { success: true, message: "Sesi dan metadata berhasil disimpan." },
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