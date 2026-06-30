import { createClient } from '@supabase/supabase-js';

// Ekstraksi variabel lingkungan
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Validasi ketersediaan kredensial kritis
if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    throw new Error(
        'Kredensial Supabase gagal dimuat. Pastikan NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY tersedia di .env.local'
    );
}

// 1. Klien Standar (Publik/Frontend)
// Digunakan jika ada kebutuhan membaca data non-sensitif langsung dari komponen klien (opsional dalam MVP ini)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 2. Klien Administrator (Backend API Routes / Server-side)
// Memiliki hak akses absolut (bypass RLS). Digunakan mutlak untuk operasi injeksi Vector Embeddings, 
// pembersihan NLP, dan pencarian Cosine Similarity oleh mesin LangChain.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        persistSession: false, // Dimatikan karena API Routes bersifat stateless
        autoRefreshToken: false,
    },
});