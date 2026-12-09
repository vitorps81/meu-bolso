import { env } from './src/config/env.js';
import app from './src/app.js';

app.listen(env.port, () => {
  console.log(`MeuBolso API rodando em http://localhost:${env.port}`);
});
