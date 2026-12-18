//expense schema
import mongoose, { Schema, type HydratedDocument } from 'mongoose';

export interface Expense {
  title: string;
  amount: number;
  category: string;
  date: Date;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
//what does hydrated document mean? A hydrated document is a Mongoose document that has been populated with data from the database. It is an instance of a Mongoose model that contains both the data and the methods defined in the schema. In other words, it is a fully functional object that represents a single document in the MongoDB collection, allowing you to interact with it using Mongoose's built-in methods and properties.
export type ExpenseDocument = HydratedDocument<Expense>;

const expenseSchema = new Schema<Expense>(
  {
    title: { type: String, required: true },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator(value:number) {
          return value >= 0 && Number.isFinite(value);
        },
      },
    },
    category: { type: String, required: true , trim: true },
    date: { type: Date, required: true },
    description: { type: String , trim: true },
  },
  {
    timestamps: true, //this will automatically add createdAt and updatedAt fields to the schema
    versionKey: false, //this will remove the __v field from the schema
  },
);

export const ExpenseModel = mongoose.model<Expense>('Expense', expenseSchema);

export default ExpenseModel;