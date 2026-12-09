import { supabase } from '../config/supabase.js';

// Valida o token JWT enviado pelo frontend (header "Authorization: Bearer <token>")
// consultando o Supabase Auth. Se válido, anexa o usuário em req.user.
export async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Token de autenticação não informado.' });
  }

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }

  req.user = data.user;
  next();
}
