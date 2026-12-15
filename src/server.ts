import app from './app';
import { connectDB } from './config/db.config';
const PORT = process.env.PORT || 3000;

async function startServer(): Promise<void>{
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}
