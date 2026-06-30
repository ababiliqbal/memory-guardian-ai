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
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 2. Klien Administrator (Backend API Routes / Server-side)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        persistSession: false, // Dimatikan karena API Routes bersifat stateless
        autoRefreshToken: false,
    },
});