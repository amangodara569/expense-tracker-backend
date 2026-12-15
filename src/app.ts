import express, { type Express, type Request, type Response} from 'express';

const app: Express = express();//app is of type Express

//parse incoming requests with JSON payloads
app.use(express.json());

app.get('/api/v1/health', (_req:Request, res:Response) => {
    res.status(200).json({
        status: 'success',
        message:'server is healthy'
    });
})

export default app;