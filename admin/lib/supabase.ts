import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Admin paneli için service role key kullanıyoruz (RLS bypass)
export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export default supabase;
