import mongoose from 'mongoose';

export async function connectDB(): Promise<void>{
    if(!process.env.MONGO_URI){
        throw new Error('MONGO_URI is not defined in environment variables');
    }
    //what does mongoose.connection.on do? it listens for events on the connection object. In this case, it listens for the 'connected' and 'error' events. When the connection is successfully established, it logs a success message. If there's an error during the connection process, it logs the error message.
    mongoose.connection.on('connected', () => {
        console.log('MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
        console.error('Error connecting to MongoDB:', err);
    });
    //why need try catch instead on mongoose.connection.on('error')? Because the try-catch block is used to handle any errors that might occur during the connection attempt itself, while the mongoose.connection.on('error') listener is used to handle errors that occur after the connection has been established. The try-catch block ensures that if there's an error during the initial connection attempt (for example, if the MongoDB server is unreachable), it will be caught and logged appropriately.
    try{
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }
}