"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
async function connectDB() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not defined in environment variables');
    }
    mongoose_1.default.connection.on('connected', () => {
        console.log('MongoDB connected successfully');
    });
    mongoose_1.default.connection.on('error', (err) => {
        console.error('Error connecting to MongoDB:', err);
    });
    try {
        await mongoose_1.default.connect(process.env.MONGO_URI);
        console.log('MongoDB connected successfully');
    }
    catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }
}
//# sourceMappingURL=database.js.map