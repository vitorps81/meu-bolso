import 'dotenv/config';

const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`\n[ERRO] Variáveis de ambiente ausentes: ${missing.join(', ')}`);
  console.error('Copie o arquivo .env.example para .env e preencha os valores.\n');
  process.exit(1);
}

export const env = {
  port: process.env.PORT || 3333,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
};
