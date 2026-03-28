import express from 'express';
import cors from 'cors';
import subscriptionRouter from './routes/subscription';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/subscription', subscriptionRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT ?? 4000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
}

export default app;
