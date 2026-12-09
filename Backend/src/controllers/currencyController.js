import * as currencyService from '../services/currencyService.js';

const CODE_REGEX = /^[A-Z]{3,4}$/;

// GET /api/currency/quotes
export async function quotes(req, res) {
  try {
    const data = await currencyService.getQuotes();
    res.json(data);
  } catch (err) {
    console.error('Erro AwesomeAPI:', err.message);
    res.status(502).json({ error: 'Não foi possível consultar as cotações no momento.' });
  }
}

// GET /api/currency/convert?from=BRL&to=USD&amount=100
export async function convert(req, res) {
  const from = String(req.query.from || '').toUpperCase();
  const to = String(req.query.to || '').toUpperCase();
  const amount = Number(req.query.amount);

  if (!CODE_REGEX.test(from) || !CODE_REGEX.test(to)) {
    return res.status(400).json({ error: 'Informe moedas válidas em "from" e "to" (ex.: USD, BRL).' });
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ error: 'Informe um "amount" numérico válido.' });
  }

  try {
    const data = await currencyService.convert(from, to, amount);
    res.json(data);
  } catch (err) {
    console.error('Erro AwesomeAPI:', err.message);
    res.status(502).json({ error: 'Não foi possível converter essas moedas.' });
  }
}
