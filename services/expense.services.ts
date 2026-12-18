import ExpenseModel, { type ExpenseDocument, type Expense } from '../models/expense.model';


//why this service layer is needed? The service layer is needed to separate the business logic from the controller layer. It acts as an intermediary between the controller and the data access layer (in this case, the Mongoose model). This separation of concerns makes the code more modular, easier to maintain, and testable. The service layer can handle complex business logic, data validation, and transformations before interacting with the database, allowing the controller to focus solely on handling HTTP requests and responses.
//without this service layer, the controller would have to directly interact with the Mongoose model, which could lead to tightly coupled code and make it harder to manage and test.

//in this form we will accept input from user
//use it in controller to validate the input data before passing it to the service layer for processing. This ensures that the data being sent to the service layer is in the correct format and meets the required criteria, reducing the risk of errors and improving the overall reliability of the application.
export interface CreateExpenseInput {
  title: string;
  amount: number;
  category: string;
  date: Date;
  description?: string;
}
export type UpdateExpenseInput = Partial<CreateExpenseInput>;
//create a new expense



export async function createExpense(
    input: CreateExpenseInput
): Promise<ExpenseDocument> {
    const expense = new ExpenseModel(input);
    return await expense.save();
}
//get all expenses
export async function getAllExpense(): Promise<ExpenseDocument[]> {
    return await ExpenseModel.find().sort({ date: -1 });
}

//get expense by id
export async function getExpenseById(id: string): Promise<ExpenseDocument | null> {
    return await ExpenseModel.findById(id);
}

//update expense by id
export async function updateExpenseById(
    id: string, 
    updates: UpdateExpenseInput
): Promise<ExpenseDocument | null> {
    //what does allowedUpdates mean? allowedUpdates is an object that contains the fields that are allowed to be updated in the expense document. It is used to filter out any fields that are not allowed to be updated, ensuring that only the specified fields can be modified. This helps maintain data integrity and prevents unauthorized changes to the expense document.
    const allowedUpdates: Partial<Record<keyof Expense, unknown>> = {};

  if (updates.title !== undefined) allowedUpdates.title = updates.title;
  if (updates.amount !== undefined) allowedUpdates.amount = updates.amount;
  if (updates.category !== undefined) allowedUpdates.category = updates.category;
  if (updates.date !== undefined) allowedUpdates.date = updates.date;
  if (updates.description !== undefined) {
    allowedUpdates.description = updates.description;
  }

  return await ExpenseModel.findByIdAndUpdate(id, allowedUpdates, {
    returnDocument: 'after',
    runValidators: true,
  });
}

//delete expense by id
export async function deleteExpenseById(id: string): Promise<ExpenseDocument | null> {
    return await ExpenseModel.findByIdAndDelete(id);
}
