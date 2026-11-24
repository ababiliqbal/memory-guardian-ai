<div align="center">

# Memory Guardian AI
### *Pedagogical Archive & Synthesis Platform*

> **"When teachers retire, their wisdom should not."**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![LangChain](https://img.shields.io/badge/LangChain-1.5-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)](https://js.langchain.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-Inference-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)](https://huggingface.co/)
[![Supabase](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

</div>

---

## Tentang Proyek Ini

**Memory Guardian AI** adalah aplikasi web berbasis kecerdasan buatan yang dirancang untuk **menggali, mengarsipkan, dan mewariskan pengalaman mengajar para guru senior** kepada generasi guru muda.

### Mengapa Aplikasi Ini Dibuat?
Setiap guru senior menyimpan kekayaan pengalaman praktis selama puluhan tahun mengajar—mulai dari cara menenangkan kelas yang gaduh, menghadapi siswa dengan motivasi belajar rendah, hingga trik menyampaikan materi sulit agar mudah dicerna. Pengetahuan semacam ini disebut ***Tacit Knowledge***: sangat berharga, tetapi hampir tidak pernah tertulis di silabus atau buku teks.

Ketika guru senior pensiun, seluruh kebijaksanaan tersebut ikut menghilang (*institutional memory loss*). Di sisi lain, guru muda yang baru terjun ke ruang kelas sering kali mengalami kebingungan karena teori di bangku kuliah tidak selalu cukup menjawab dinamika nyata di lapangan. **Memory Guardian AI** hadir untuk menjembatani kesenjangan tersebut.

---

## Tujuan & Nilai Utama

Aplikasi ini dibangun untuk:
1. **Melestarikan Memori Institusi Pendidikan** — Mengubah pengalaman tak tertulis (*tacit knowledge*) para pendidik senior menjadi arsip digital terstruktur yang bertahan lintas generasi.
2. **Memudahkan Berbagi Pengalaman bagi Guru Senior** — Menyediakan ruang wawancara interaktif berbasis teks maupun suara (*voice note*) bersama AI yang empatik, sehingga guru senior cukup bercerita secara alami tanpa harus menulis laporan panjang.
3. **Memberikan Solusi Taktis Nyata bagi Guru Muda** — Membantu guru muda berkonsultasi mengenai kendala kelas dengan bahasa sehari-hari dan mendapatkan rangkuman solusi yang **murni bersumber dari pengalaman nyata pendidik senior**, lengkap dengan transparansi rujukan narasumbernya.

---

## Tech Stack & Arsitektur Sistem

### Teknologi yang Digunakan

| Lapisan | Teknologi | Peran dalam Aplikasi |
| :--- | :--- | :--- |
| **Full-Stack Framework** | **Next.js 16 (App Router)** & **React 19** | Antarmuka pengguna responsif serta *stateless* API Routes untuk orkestrasi AI dan database. |
| **Bahasa & Styling** | **TypeScript 5** & **Tailwind CSS v4** | Menjamin keamanan tipe data (*type safety*) dan tampilan antarmuka yang bersih serta modern. |
| **LLM & Orkestrasi** | **Google Gemini 2.5 Flash** via **LangChain** | Menjalankan agen pewawancara empatik di ruang senior serta sintesis jawaban RAG di ruang junior. |
| **Speech-to-Text** | **OpenAI Whisper Large v3** (Hugging Face) | Mengubah rekaman suara (*voice note*) guru senior secara otomatis menjadi teks wawancara. |
| **Text Embedding** | **paraphrase-multilingual-MiniLM-L12-v2** (Hugging Face) | Mengonversi pengalaman pedagogis dan pertanyaan pengguna menjadi vektor semantik 384 dimensi. |
| **Database & Vector Store** | **Supabase (PostgreSQL + `pgvector`)** | Menyimpan metadata sesi pendidik, arsip teks asli, serta menjalankan pencarian kemiripan kosinus (*Cosine Similarity*). |

### Keunggulan Arsitektur

Aplikasi ini menerapkan dua *pipeline* utama yang saling terhubung melalui **Retrieval-Augmented Generation (RAG)**:

* **Empathetic Interview & Extraction Pipeline (`/senior`)**:
  AI diposisikan sebagai "murid" yang aktif menggali detail pengalaman guru hingga 10 siklus percakapan, dilengkapi dukungan perekaman audio langsung dari peramban. Setelah sesi berakhir, intisari pengalaman digabungkan dengan profil pendidik, diubah menjadi *embedding* vektor, lalu diarsipkan ke `pgvector`.
* **Zero-Hallucination RAG Synthesis Pipeline (`/junior`)**:
  Pertanyaan guru muda diubah menjadi vektor dan dicocokkan melalui fungsi RPC PostgreSQL (`match_tacit_knowledge`) dengan indeks **HNSW** dan ambang batas kemiripan ketat ($\ge 50\%$). Model LLM diinstruksikan secara ketat agar hanya mensintesis solusi dari konteks tervalidasi—jika konteks tidak relevan, sistem memicu mekanisme penolakan (`[TIDAK_ADA_KORELASI]`) dan menyembunyikan kartu referensi agar tidak menyesatkan pengguna.
* **Multi-Key Failover Rotation**:
  Pemanggilan Gemini API mendukung rotasi beberapa kunci API secara otomatis untuk menjaga ketersediaan layanan saat terjadi *rate limit*.
* **Server-Side Security Boundary**:
  Seluruh operasi penulisan basis data, eksekusi RPC vektor, dan pemanggilan model AI dijalankan sepenuhnya di sisi server melalui Next.js API Routes menggunakan kredensial privat.

```mermaid
flowchart LR
    subgraph Senior ["1. Ruang Pendidik Senior (/senior)"]
        A[Profil & Persetujuan Etis] --> B[Wawancara AI Empatik]
        V[Voice Note / Audio] -->|Whisper Large v3| B
        B -->|Gemini 2.5 Flash| C[Ekstraksi Pengalaman]
        C -->|MiniLM-L12-v2| D[Vector Embedding 384d]
    end

    D --> DB[(Supabase PostgreSQL + pgvector)]

    subgraph Junior ["2. Ruang Guru Muda (/junior)"]
        Q[Kueri Kendala Kelas] -->|MiniLM-L12-v2| QE[Query Embedding]
        QE -->|RPC match_tacit_knowledge| DB
        DB -->|Similarity >= 50%| G{Validasi Konteks}
        G -->|Relevan| S[Sintesis Solusi + Kartu Rujukan]
        G -->|Tidak Relevan| R[Penolakan Anti-Halusinasi]
    end
```

### Struktur Direktori Ringkas

```text
memory-guardian-ai/
├── public/                     # Aset statis aplikasi
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/           # Agen pewawancara empatik (Gemini + LangChain)
│   │   │   ├── extract/        # Vektorisasi & penyimpanan tacit knowledge
│   │   │   ├── rag/            # Pencarian semantik & sintesis solusi RAG
│   │   │   ├── session/        # Inisialisasi, cek duplikat, dan update sesi
│   │   │   └── transcribe/     # Transkripsi suara ke teks (Whisper)
│   │   ├── senior/             # Halaman & hook ruang wawancara guru senior
│   │   ├── junior/             # Halaman ruang pencarian solusi guru muda
│   │   └── page.tsx            # Halaman utama (Landing Page)
│   └── lib/
│       └── supabase/           # Inisialisasi klien Supabase (Public & Admin)
├── .env.example                # Contoh variabel lingkungan
├── package.json                # Daftar dependensi dan skrip proyek
└── tsconfig.json               # Konfigurasi TypeScript
```

---

## Cara Menjalankan di Lokal (Step-by-Step)

### 1. Prasyarat
Pastikan di komputer Anda sudah terpasang dan tersedia:
* [Node.js](https://nodejs.org/) versi **20.x** atau lebih baru (beserta `npm`).
* Akun [Supabase](https://supabase.com/) (untuk database PostgreSQL + `pgvector`).
* API Key [Google AI Studio (Gemini)](https://aistudio.google.com/).
* Access Token [Hugging Face](https://huggingface.co/settings/tokens) dengan izin akses *Inference*.

### 2. Clone Repositori & Instal Dependensi
```bash
git clone https://github.com/<username-github-anda>/memory-guardian-ai.git
cd memory-guardian-ai
npm install
```

### 3. Siapkan Database di Supabase
1. Buat project baru di dashboard [Supabase](https://supabase.com/dashboard).
2. Buka menu **SQL Editor** > **New Query**, lalu jalankan perintah SQL berikut untuk mengaktifkan `pgvector`, membuat tabel, indeks pencarian, dan fungsi RPC:

```sql
-- 1. Aktifkan ekstensi vektor
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Tabel metadata sesi pendidik
CREATE TABLE IF NOT EXISTS educator_sessions (
    id UUID PRIMARY KEY,
    has_consented BOOLEAN DEFAULT true,
    institution TEXT NOT NULL,
    educator_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    years_of_experience INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabel arsip tacit knowledge & embedding 384 dimensi
CREATE TABLE IF NOT EXISTS tacit_knowledge (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID REFERENCES educator_sessions(id) ON DELETE CASCADE,
    educator_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    institution TEXT NOT NULL,
    original_text TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Indeks HNSW untuk pencarian vektor cepat
CREATE INDEX IF NOT EXISTS tacit_knowledge_embedding_idx
ON tacit_knowledge
USING hnsw (embedding vector_cosine_ops);

-- 5. Fungsi RPC pencarian kemiripan semantik
CREATE OR REPLACE FUNCTION match_tacit_knowledge(
    query_embedding VECTOR(384),
    match_threshold FLOAT,
    match_count INT
)
RETURNS TABLE (
    id BIGINT,
    session_id UUID,
    educator_name TEXT,
    subject TEXT,
    institution TEXT,
    original_text TEXT,
    content TEXT,
    similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        tk.id,
        tk.session_id,
        tk.educator_name,
        tk.subject,
        tk.institution,
        tk.original_text,
        tk.content,
        1 - (tk.embedding <=> query_embedding) AS similarity
    FROM tacit_knowledge tk
    WHERE 1 - (tk.embedding <=> query_embedding) >= match_threshold
    ORDER BY tk.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;
```

### 4. Konfigurasi Environment Variables
Buat file `.env.local` di direktori utama (*root*) proyek dan isi dengan kredensial milik Anda sendiri:

```env
# Supabase (Ambil dari Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL="https://<project-id-anda>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<supabase-anon-key-anda>"
SUPABASE_SERVICE_ROLE_KEY="<supabase-service-role-key-anda>"

# Hugging Face Inference API (Untuk Whisper & MiniLM Embedding)
HF_TOKEN="hf_<token-hugging-face-anda>"

# Google Gemini API Keys (Mendukung lebih dari satu kunci, pisahkan dengan koma untuk rotasi otomatis)
GEMINI_API_KEYS="<gemini-api-key-1>,<gemini-api-key-2>"
```

> **Catatan Keamanan:** Jangan pernah mengunggah (*commit*) file `.env.local` ke repositori publik. Pastikan `.env.local` selalu terdaftar di `.gitignore`.

### 5. Jalankan Aplikasi di Lokal
```bash
npm run dev
```
Buka peramban dan akses `http://localhost:3000`.

---

## Cara Deploy ke Production (Vercel)

Karena proyek ini dibangun dengan **Next.js App Router**, cara tercepat untuk melakukan *deployment* adalah menggunakan [Vercel](https://vercel.com/):

1. **Push kode ke GitHub** (pastikan `.env.local` tidak ikut terunggah).
2. Masuk ke dashboard [Vercel](https://vercel.com/), klik **Add New Project**, lalu pilih repositori `memory-guardian-ai`.
3. Pada bagian **Environment Variables**, tambahkan ke-5 variabel yang sama persis seperti di file `.env.local`:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   * `SUPABASE_SERVICE_ROLE_KEY`
   * `HF_TOKEN`
   * `GEMINI_API_KEYS`
4. Klik **Deploy** dan tunggu proses *build* selesai.
5. Setelah aktif, uji alur `/senior` (simpan pengalaman) dan `/junior` (cari solusi) untuk memastikan koneksi ke Supabase, Hugging Face, dan Gemini berjalan lancar.

> **Tips:** Jika suatu saat Anda mengganti kredensial database atau API Key di menu *Settings > Environment Variables* Vercel, lakukan **Redeploy** pada tab *Deployments* agar perubahan langsung diterapkan.
