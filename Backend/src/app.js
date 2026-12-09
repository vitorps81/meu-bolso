import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { authMiddleware } from './middlewares/authMiddleware.js';
import transactionRoutes from './routes/transactionRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import currencyRoutes from './routes/currencyRoutes.js';

const app = express();

// Aceita várias origens separadas por vírgula (ex.: localhost + domínio da Vercel)
const allowedOrigins = env.frontendUrl.split(',').map((o) => o.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error('Origem não permitida pelo CORS'));
    },
  })
);
app.use(express.json());

// Rota pública (útil para testar o deploy e "acordar" o Render)
app.get('/', (req, res) => res.json({ name: 'MeuBolso API', status: 'ok' }));

// Todas as rotas abaixo exigem usuário autenticado
app.use('/api/transactions', authMiddleware, transactionRoutes);
app.use('/api/categories', authMiddleware, categoryRoutes);
app.use('/api/currency', authMiddleware, currencyRoutes);

app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

export default app;
