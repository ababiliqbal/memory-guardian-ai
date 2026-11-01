<div align="center">

# Memory Guardian AI
### *Pedagogical Archive & Synthesis System*

> **"When teachers retire, their wisdom should not."**

Platform berbasis kecerdasan buatan (*Artificial Intelligence*) yang didesain untuk menangkap, mengarsipkan, dan meregenerasi **kearifan tak tertulis (*Tacit Knowledge*)** dari para pendidik senior agar dapat diwariskan secara taktis kepada generasi guru muda melalui arsitektur **Retrieval-Augmented Generation (RAG)**.

---

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![LangChain](https://img.shields.io/badge/LangChain-v1.5-1C3C3C?style=for-the-badge&logo=langchain)](https://js.langchain.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Hugging Face](https://img.shields.io/badge/Hugging_Face-Whisper_%26_MiniLM-FFD21E?style=for-the-badge&logo=huggingface)](https://huggingface.co/)
[![Supabase](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)

</div>

---

## 📖 Daftar Isi

1. [Latar Belakang & Masalah](#-latar-belakang--masalah)
2. [Solusi yang Ditawarkan](#-solusi-yang-ditawarkan)
3. [Fitur Utama](#-fitur-utama)
4. [Arsitektur Sistem & Alur Kerja](#-arsitektur-sistem--alur-kerja)
5. [Tech Stack](#-tech-stack)
6. [Struktur Database (Supabase + pgvector)](#-struktur-database-supabase--pgvector)
7. [Panduan Memulai (Getting Started)](#-panduan-memulai-getting-started)
8. [Struktur Direktori Proyek](#-struktur-direktori-proyek)

---

## 📌 Latar Belakang & Masalah

* **Kehilangan Memori Institusi (*Institutional Memory Loss*)**: Pendidik senior memiliki pengalaman berpuluh-puluh tahun dalam menangani psikologi murid, dinamika kelas, resolusi konflik, dan metode pedagogi kontekstual. Namun, ketika mereka memasuki masa purnatugas (pensiun), sebagian besar kebijaksanaan berharga ini hilang begitu saja karena tidak pernah tercatat di silabus atau buku teks resmi (*Tacit Knowledge*).
* **Kesenjangan Guru Baru (*The Novice Teacher Dilemma*)**: Guru pemula sering kali menghadapi *culture shock* di kelas. Teori pedagogis formal di bangku kuliah kerap kali berbeda dengan realitas lapangan, memaksa guru muda melakukan *trial-and-error* mandiri yang memakan waktu dan energi psikologis.

---

## 💡 Solusi yang Ditawarkan

**Memory Guardian AI** menjadi jembatan antar-generasi pendidik dengan mentransformasikan *Tacit Knowledge* menjadi *Explicit Knowledge* terstruktur:
1. **Menggali**: Mewawancarai guru senior secara empatik dan interaktif melalui dialog cerdas serta perekaman suara langsung.
2. **Mengarsipkan**: Menyimpan esensi kearifan ke dalam basis data vektor berdimensi tinggi (*Vector Database*).
3. **Mensintesis**: Menyediakan mesin pencari solusi berbasis RAG bagi guru muda yang menghasilkan solusi teruji tanpa halusinasi (*Zero-Hallucination Guard*).

---

## ✨ Fitur Utama

### 1. Ruang Pendidik Senior (`/senior` — *Wisdom Extraction*)
* **Persetujuan Etis & Profil**: Formulir pendataan terstandar (nama, mata pelajaran, jenjang, lama mengajar) dilengkapi persetujuan etis pemrosesan data.
* **Pewawancara Empatik AI**: Menggunakan LLM Gemini yang diposisikan sebagai "murid yang ingin belajar", menggali cerita nyata di kelas hingga 10 siklus interaksi mendalam.
* **Integrasi Suara (Speech-to-Text)**: Dilengkapi fitur *Voice Note* berbasis browser dengan transkripsi otomatis menggunakan model **Whisper Large v3** via Hugging Face.
* **Ekstraksi & Vektorisasi Otomatis**: Hasil wawancara dinormalisasi dan diubah menjadi vektor representasi 384-dimensi untuk pengarsipan permanen.

### 2. Ruang Guru Muda (`/junior` — *Pedagogical Synthesis*)
* **Pencarian Bahasa Alami**: Guru muda dapat menceritakan kendala kelas yang dialami dalam bahasa sehari-hari.
* **Pencarian Semantik (*Semantic Similarity Search*)**: Penelusuran arsip pengalaman guru senior berbasis *Cosine Similarity* dengan ambang batas kecocokan ketat ($\ge 50\%$).
* **Sintesis Solusi Preskriptif**: AI merumuskan intisari solusi taktis padat (3–5 kalimat) yang murni bersumber dari pengalaman nyata para pendidik senior.
* **Zero-Hallucination Guard**: Sistem secara otomatis menolak menjawab jika kueri tidak memiliki rujukan yang relevan di basis data, mencegah rekomendasi yang mengada-ada.
* **Transparansi Rujukan**: Menampilkan kartu identitas pendidik sumber, lama pengalaman mengajar, tingkat relevansi kasus, dan modal pop-up kutipan pengalaman asli.

---

## 🏗 Arsitektur Sistem & Alur Kerja

```mermaid
flowchart TD
    subgraph Pendidik_Senior ["Ruang Pendidik Senior (/senior)"]
        A[Input Profil & Persetujuan Etis] --> B[Wawancara Adaptif Empatik]
        C[Input Audio / Voice Note] -->|Whisper Large v3| B
        B -->|Gemini 2.5 Flash via LangChain| D{Evaluasi Siklus Wawancara}
        D -->|Selesai| E[Ekstraksi Intisari Pengalaman]
        E -->|MiniLM-L12-v2| F[Generate Vector Embedding]
        F --> G[(Supabase pgvector)]
    end

    subgraph Guru_Muda ["Ruang Guru Muda (/junior)"]
        H[Kueri Masalah di Kelas] -->|MiniLM-L12-v2| I[Embedding Kueri]
        I -->|RPC match_tacit_knowledge| G
        G -->|Top Matched Documents| J{Kemiripan Semantik >= 50%?}
        J -->|Tidak Relevan| K[Penolakan Anti-Halusinasi]
        J -->|Relevan| L[Sintesis Solusi Berbasis Konteks]
        L -->|Gemini 2.5 Flash| M[Output Solusi Taktis + Kartu Rujukan Guru]
    end
```

---

## 🛠 Tech Stack

| Kategori | Teknologi | Kegunaan / Peran |
| :--- | :--- | :--- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) | Full-stack framework, Server Components, dan API Routes *stateless* |
| **UI Library** | [React 19](https://react.dev/) | Library antarmuka reaktif dan pengelolaan status komponen |
| **Bahasa** | [TypeScript 5](https://www.typescriptlang.org/) | Pengetikan statis (*type safety*) di seluruh kode aplikasi |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Utilitas styling modern, efek transisi, *glassmorphism*, dan animasi |
| **AI Orchestration**| [LangChain](https://js.langchain.com/) | Manajemen prompt, chaining pesan AI, dan orkestrasi LLM |
| **Generative LLM** | [Google Gemini 2.5 Flash](https://ai.google.dev/) | Pewawancara empatik dan generator sintesis RAG (dengan rotasi multi-API key) |
| **Speech-to-Text** | [OpenAI Whisper Large v3](https://huggingface.co/openai/whisper-large-v3) | Transkripsi audio rekaman suara pendidik via Hugging Face Inference API |
| **Text Embedding** | [Paraphrase Multilingual MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2) | Ekstraksi representasi vektor teks multibahasa (384 dimensi) |
| **Basis Data** | [Supabase](https://supabase.com/) (PostgreSQL) | Penyimpanan relasional dan vektor database menggunakan ekstensi `pgvector` |

---

## 🗄 Struktur Database (Supabase + pgvector)

Sistem menggunakan database PostgreSQL di Supabase dengan ekstensi `pgvector`. Berikut adalah skema ringkas yang digunakan:

```sql
-- 1. Mengaktifkan ekstensi vektor
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Tabel Sesi & Metadata Pendidik
CREATE TABLE educator_sessions (
    id UUID PRIMARY KEY,
    has_consented BOOLEAN DEFAULT true,
    institution TEXT NOT NULL,
    educator_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    years_of_experience INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabel Tacit Knowledge & Vektor Embedding
CREATE TABLE tacit_knowledge (
    id BIGSERIAL PRIMARY KEY,
    session_id UUID REFERENCES educator_sessions(id) ON DELETE CASCADE,
    educator_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    institution TEXT NOT NULL,
    original_text TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(384),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Fungsi Pencarian Kemiripan Vektor (RPC)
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

---

## 🚀 Panduan Memulai (Getting Started)

### 1. Prasyarat Sistem
* [Node.js](https://nodejs.org/) versi 20.x atau yang lebih baru
* Akun [Supabase](https://supabase.com/) dengan project PostgreSQL aktif
* Kunci API [Google AI Studio (Gemini)](https://aistudio.google.com/)
* Token akses [Hugging Face](https://huggingface.co/settings/tokens)

### 2. Klon Repositori
```bash
git clone https://github.com/username-anda/memory-guardian-ai.git
cd memory-guardian-ai
```

### 3. Konfigurasi Environment Variables
Salin file `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```

Isi variabel-variabel berikut di `.env.local`:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT_ID].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOi..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."

# Hugging Face Inference API (Whisper & MiniLM)
HF_TOKEN="hf_..."

# Google Gemini API Keys (Mendukung rotasi multi-kunci dipisahkan koma)
GEMINI_API_KEYS="AIzaSyA..., AIzaSyB..."
```

### 4. Instalasi Dependensi
```bash
npm install
```

### 5. Jalankan Server Pengembangan
```bash
npm run dev
```

Buka peramban Anda di `http://localhost:3000` untuk melihat aplikasi berjalan.

---

## 📂 Struktur Direktori Proyek

```text
memory-guardian-ai/
├── public/                 # File aset statis
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/        # Endpoint pewawancara AI Gemini (Senior)
│   │   │   ├── extract/     # Endpoint vektorisasi & penyimpanan ke pgvector
│   │   │   ├── rag/         # Endpoint pencarian semantik & sintesis solusi (Junior)
│   │   │   ├── session/     # Pengelolaan inisialisasi, cek, dan update metadata sesi
│   │   │   └── transcribe/  # Endpoint Speech-to-Text audio via Whisper
│   │   ├── junior/          # Antarmuka Ruang Guru Muda (Pencarian & Solusi RAG)
│   │   ├── senior/          # Antarmuka Ruang Pendidik Senior (Wawancara & Ekstraksi)
│   │   ├── globals.css      # Styling global Tailwind CSS
│   │   ├── layout.tsx       # Root layout aplikasi
│   │   └── page.tsx         # Halaman utama (Landing Page)
│   └── lib/
│       └── supabase/        # Inisialisasi Klien Supabase (Anon & Admin Service Role)
├── .env.example             # Contoh template environment variables
├── package.json             # Konfigurasi dependensi dan skrip proyek
└── tsconfig.json            # Konfigurasi TypeScript
```

---

<div align="center">

Dibuat dengan ❤️ untuk kemajuan pendidikan dan pelestarian kearifan guru Indonesia.

</div>
