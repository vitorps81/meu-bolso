import { supabase } from './supabase';

// Cadastro. Se a confirmação de e-mail estiver ativa no Supabase, "session" vem null.
export async function signUp({ name, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
  if (error) throw error;
  return data;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function updateName(name) {
  const { data, error } = await supabase.auth.updateUser({ data: { name } });
  if (error) throw error;
  return data.user;
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

// Traduz as mensagens de erro mais comuns do Supabase Auth.
export function authErrorMessage(error) {
  const msg = (error?.message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (msg.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar.';
  if (msg.includes('already registered') || msg.includes('already been registered'))
    return 'Este e-mail já está cadastrado.';
  if (msg.includes('password should be at least')) return 'A senha deve ter pelo menos 6 caracteres.';
  if (msg.includes('rate limit')) return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
  if (msg.includes('failed to fetch')) return 'Sem conexão com o servidor.';
  return error?.message || 'Ocorreu um erro. Tente novamente.';
}
