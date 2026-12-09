import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Cliente com a service_role key: usado SOMENTE no backend (nunca no frontend).
// Como essa chave ignora o RLS, todas as consultas filtram por user_id manualmente.
export const supabase = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
