import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function getConfigError(): string | null {
  if (!supabaseUrl || !supabaseAnonKey) {
    return 'Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.';
  }
  return null;
}

export const supabase = getConfigError()
  ? null
  : createClient(supabaseUrl as string, supabaseAnonKey as string);
