import { NextResponse } from "next/server";

// Mendefinisikan method POST untuk menginisialisasi sesi baru
export async function POST() {
    try {
        // Menghasilkan UUID versi 4 yang unik secara kriptografi
        const sessionId = crypto.randomUUID();

        // Mengembalikan respons JSON dengan status 201 (Created)
        return NextResponse.json(
            {
                success: true,
                message: "Sesi berhasil dibuat.",
                data: {
                    sessionId: sessionId,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        // Menangani galat internal server jika proses pembuatan sesi gagal
        console.error("Gagal menghasilkan UUID Sesi:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Terjadi kesalahan internal saat membuat sesi.",
            },
            { status: 500 }
        );
    }
}