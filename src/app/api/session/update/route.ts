import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { sessionId, jenjang, nama, mapel, lamaMengajar, deleteSessionIds } = body;

        if (!sessionId || !jenjang || !nama || !mapel || !lamaMengajar) {
            return NextResponse.json(
                { success: false, message: "Data metadata tidak lengkap." },
                { status: 400 }
            );
        }

        // Jika ada sesi yang harus dihapus, hapus terlebih dahulu
        if (deleteSessionIds && Array.isArray(deleteSessionIds) && deleteSessionIds.length > 0) {
            // Hapus data tacit_knowledge yang berelasi
            await supabaseAdmin.from("tacit_knowledge").delete().in("session_id", deleteSessionIds);
            
            const { error: deleteError } = await supabaseAdmin
                .from("educator_sessions")
                .delete()
                .in("id", deleteSessionIds);
            
            if (deleteError) {
                console.error("Kesalahan menghapus duplikat:", deleteError);
            }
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