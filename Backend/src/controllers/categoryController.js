import { supabase } from '../config/supabase.js';

const TYPES = ['income', 'expense'];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

const DEFAULT_CATEGORIES = [
  { name: 'Salário', type: 'income', color: '#16a34a' },
  { name: 'Outras receitas', type: 'income', color: '#0d9488' },
  { name: 'Alimentação', type: 'expense', color: '#f97316' },
  { name: 'Moradia', type: 'expense', color: '#6366f1' },
  { name: 'Transporte', type: 'expense', color: '#0ea5e9' },
  { name: 'Lazer', type: 'expense', color: '#ec4899' },
  { name: 'Saúde', type: 'expense', color: '#ef4444' },
  { name: 'Educação', type: 'expense', color: '#eab308' },
];

function validate(body) {
  const name = String(body.name || '').trim();
  const type = body.type;
  const color = body.color || '#6c757d';

  if (!name) return { error: 'O nome da categoria é obrigatório.' };
  if (name.length > 40) return { error: 'O nome pode ter no máximo 40 caracteres.' };
  if (!TYPES.includes(type)) return { error: 'O tipo deve ser "income" ou "expense".' };
  if (!HEX_COLOR.test(color)) return { error: 'Cor inválida (use o formato #RRGGBB).' };

  return { value: { name, type, color } };
}

// GET /api/categories
export async function list(req, res) {
  const userId = req.user.id;

  let { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('name');
  if (error) return res.status(500).json({ error: error.message });

  // Primeiro acesso do usuário: cria categorias padrão.
  if (data.length === 0) {
    const seed = DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId }));
    const inserted = await supabase.from('categories').insert(seed).select('*');
    if (inserted.error) return res.status(500).json({ error: inserted.error.message });
    data = inserted.data.sort((a, b) => a.name.localeCompare(b.name));
  }

  res.json(data);
}

// POST /api/categories
export async function create(req, res) {
  const { value, error: validationError } = validate(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  const { data, error } = await supabase
    .from('categories')
    .insert({ ...value, user_id: req.user.id })
    .select()
    .single();

  if (error) {
    const status = error.code === '23505' ? 409 : 500;
    const message = status === 409 ? 'Você já tem uma categoria com esse nome e tipo.' : error.message;
    return res.status(status).json({ error: message });
  }
  res.status(201).json(data);
}

// PUT /api/categories/:id
export async function update(req, res) {
  const { value, error: validationError } = validate(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  const { data, error } = await supabase
    .from('categories')
    .update(value)
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select()
    .maybeSingle();

  if (error) {
    const status = error.code === '23505' ? 409 : 500;
    const message = status === 409 ? 'Você já tem uma categoria com esse nome e tipo.' : error.message;
    return res.status(status).json({ error: message });
  }
  if (!data) return res.status(404).json({ error: 'Categoria não encontrada.' });
  res.json(data);
}

// DELETE /api/categories/:id  (lançamentos ficam "sem categoria")
export async function remove(req, res) {
  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select('id');

  if (error) return res.status(500).json({ error: error.message });
  if (!data.length) return res.status(404).json({ error: 'Categoria não encontrada.' });
  res.status(204).send();
}
