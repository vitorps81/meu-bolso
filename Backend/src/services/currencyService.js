// Integração com a AwesomeAPI (https://docs.awesomeapi.com.br/api-de-moedas)
const BASE_URL = 'https://economia.awesomeapi.com.br';
const CACHE_TTL_MS = 60 * 1000; // evita bater na API externa a cada requisição

const DEFAULT_PAIRS = ['USD-BRL', 'EUR-BRL', 'BTC-BRL'];
const cache = new Map();

async function fetchLast(pairs) {
  const key = pairs.join(',');
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.data;

  const response = await fetch(`${BASE_URL}/last/${key}`);
  if (!response.ok) {
    throw new Error(`AwesomeAPI respondeu com status ${response.status}`);
  }
  const data = await response.json();
  cache.set(key, { at: Date.now(), data });
  return data;
}

function normalize(item) {
  return {
    code: item.code,
    codein: item.codein,
    name: item.name,
    bid: Number(item.bid),
    ask: Number(item.ask),
    high: Number(item.high),
    low: Number(item.low),
    pctChange: Number(item.pctChange),
    updatedAt: item.create_date,
  };
}

export async function getQuotes(pairs = DEFAULT_PAIRS) {
  const data = await fetchLast(pairs);
  return Object.values(data).map(normalize);
}

// Converte "amount" de uma moeda para outra usando o valor de compra (bid).
export async function convert(from, to, amount) {
  if (from === to) return { from, to, amount, rate: 1, result: amount };

  try {
    const data = await fetchLast([`${from}-${to}`]);
    const quote = Object.values(data)[0];
    const rate = Number(quote.bid);
    return { from, to, amount, rate, result: amount * rate };
  } catch {
    // Alguns pares só existem no sentido contrário (ex.: BRL-BTC): tenta o inverso.
    const data = await fetchLast([`${to}-${from}`]);
    const quote = Object.values(data)[0];
    const rate = 1 / Number(quote.bid);
    return { from, to, amount, rate, result: amount * rate };
  }
}
