import { supabase } from '../config/supabase.js';

const TYPES = ['income', 'expense'];
const SELECT = '*, category:categories(id, name, color, type)';

// Valida e normaliza o corpo da requisição. Retorna { value } ou { error }.
function validate(body) {
  const description = String(body.description || '').trim();
  const amount = Number(body.amount);
  const type = body.type;
  const date = body.date;
  const categoryId = body.category_id || null;

  if (!description) return { error: 'A descrição é obrigatória.' };
  if (description.length > 120) return { error: 'A descrição pode ter no máximo 120 caracteres.' };
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'O valor deve ser maior que zero.' };
  if (!TYPES.includes(type)) return { error: 'O tipo deve ser "income" ou "expense".' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || Number.isNaN(Date.parse(date))) {
    return { error: 'Data inválida (use o formato AAAA-MM-DD).' };
  }

  return {
    value: { description, amount: Math.round(amount * 100) / 100, type, date, category_id: categoryId },
  };
}

// Garante que a categoria informada pertence ao usuário logado.
async function categoryBelongsToUser(categoryId, userId) {
  if (!categoryId) return true;
  const { data } = await supabase
    .from('categories')
    .select('id')
    .eq('id', categoryId)
    .eq('user_id', userId)
    .maybeSingle();
  return Boolean(data);
}

// GET /api/transactions?month=2026-11&type=expense&category_id=...&search=...
export async function list(req, res) {
  const { month, type, category_id: categoryId, search } = req.query;

  let query = supabase
    .from('transactions')
    .select(SELECT)
    .eq('user_id', req.user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [year, m] = month.split('-').map(Number);
    const start = `${month}-01`;
    const next = m === 12 ? `${year + 1}-01-01` : `${year}-${String(m + 1).padStart(2, '0')}-01`;
    query = query.gte('date', start).lt('date', next);
  }
  if (TYPES.includes(type)) query = query.eq('type', type);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (search) query = query.ilike('description', `%${String(search).replace(/[%,]/g, '')}%`);

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

// GET /api/transactions/summary  -> dados do dashboard
export async function summary(req, res) {
  const { data, error } = await supabase
    .from('transactions')
    .select(SELECT)
    .eq('user_id', req.user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });

  let income = 0;
  let expense = 0;
  const byCategory = new Map();
  const byMonth = new Map();

  for (const t of data) {
    const amount = Number(t.amount);
    const month = t.date.slice(0, 7);
    const bucket = byMonth.get(month) || { month, income: 0, expense: 0 };

    if (t.type === 'income') {
      income += amount;
      bucket.income += amount;
    } else {
      expense += amount;
      bucket.expense += amount;
      const key = t.category?.name || 'Sem categoria';
      const current = byCategory.get(key) || { name: key, color: t.category?.color || '#6c757d', total: 0 };
      current.total += amount;
      byCategory.set(key, current);
    }
    byMonth.set(month, bucket);
  }

  res.json({
    totals: { income, expense, balance: income - expense },
    expensesByCategory: [...byCategory.values()].sort((a, b) => b.total - a.total),
    monthly: [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month)).slice(-6),
    recent: data.slice(0, 5),
  });
}

// POST /api/transactions
export async function create(req, res) {
  const { value, error: validationError } = validate(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  if (!(await categoryBelongsToUser(value.category_id, req.user.id))) {
    return res.status(400).json({ error: 'Categoria inválida.' });
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({ ...value, user_id: req.user.id })
    .select(SELECT)
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
}

// PUT /api/transactions/:id
export async function update(req, res) {
  const { value, error: validationError } = validate(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  if (!(await categoryBelongsToUser(value.category_id, req.user.id))) {
    return res.status(400).json({ error: 'Categoria inválida.' });
  }

  const { data, error } = await supabase
    .from('transactions')
    .update(value)
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select(SELECT)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Lançamento não encontrado.' });
  res.json(data);
}

// DELETE /api/transactions/:id
export async function remove(req, res) {
  const { data, error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .select('id');

  if (error) return res.status(500).json({ error: error.message });
  if (!data.length) return res.status(404).json({ error: 'Lançamento não encontrado.' });
  res.status(204).send();
}
