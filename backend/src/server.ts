import express from 'express';
import { router } from './routes';
import { errorHandler } from './http';

const app = express();
app.use(express.json());
app.use('/api', router);
app.use(errorHandler);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API running at http://localhost:${port}/api`));
