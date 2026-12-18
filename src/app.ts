import express, { type Express, type Request, type Response} from 'express';
import expenseRoutes from '../routes/expense.routes.js';

const app: Express = express();//app is of type Express

//parse incoming requests with JSON payloads
app.use(express.json());
app.use('/api/v1/expenses', expenseRoutes);

app.get('/api/v1/health', (_req:Request, res:Response) => {
    res.status(200).json({
        status: 'success',
        message:'server is healthy'
    });
})

export default app;