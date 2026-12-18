// import ExpenseModel, { type ExpenseDocument, type Expense } from '../models/expense.model';


// //why this service layer is needed? The service layer is needed to separate the business logic from the controller layer. It acts as an intermediary between the controller and the data access layer (in this case, the Mongoose model). This separation of concerns makes the code more modular, easier to maintain, and testable. The service layer can handle complex business logic, data validation, and transformations before interacting with the database, allowing the controller to focus solely on handling HTTP requests and responses.
// //without this service layer, the controller would have to directly interact with the Mongoose model, which could lead to tightly coupled code and make it harder to manage and test.

// //in this form we will accept input from user
// //use it in controller to validate the input data before passing it to the service layer for processing. This ensures that the data being sent to the service layer is in the correct format and meets the required criteria, reducing the risk of errors and improving the overall reliability of the application.
// export interface CreateExpenseInput {
//   title: string;
//   amount: number;
//   category: string;
//   date: Date;
//   description?: string;
// }
// export type UpdateExpenseInput = Partial<CreateExpenseInput>;
// //create a new expense



// export async function createExpense(
//     input: CreateExpenseInput
// ): Promise<ExpenseDocument> {
//     const expense = new ExpenseModel(input);
//     return await expense.save();
// }
// //get all expenses
// export async function getAllExpense(): Promise<ExpenseDocument[]> {
//     return await ExpenseModel.find().sort({ date: -1 });
// }

// //get expense by id
// export async function getExpenseById(id: string): Promise<ExpenseDocument | null> {
//     return await ExpenseModel.findById(id);
// }

// //update expense by id
// export async function updateExpenseById(
//     id: string, 
//     updates: UpdateExpenseInput
// ): Promise<ExpenseDocument | null> {
//     //what does allowedUpdates mean? allowedUpdates is an object that contains the fields that are allowed to be updated in the expense document. It is used to filter out any fields that are not allowed to be updated, ensuring that only the specified fields can be modified. This helps maintain data integrity and prevents unauthorized changes to the expense document.
//     const allowedUpdates: Partial<Record<keyof Expense, unknown>> = {};

//   if (updates.title !== undefined) allowedUpdates.title = updates.title;
//   if (updates.amount !== undefined) allowedUpdates.amount = updates.amount;
//   if (updates.category !== undefined) allowedUpdates.category = updates.category;
//   if (updates.date !== undefined) allowedUpdates.date = updates.date;
//   if (updates.description !== undefined) {
//     allowedUpdates.description = updates.description;
//   }

//   return await ExpenseModel.findByIdAndUpdate(id, allowedUpdates, {
//     returnDocument: 'after',
//     runValidators: true,
//   });
// }

// //delete expense by id
// export async function deleteExpenseById(id: string): Promise<ExpenseDocument | null> {
//     return await ExpenseModel.findByIdAndDelete(id);
// }
import Category, { type CategoryDocument } from '../models/category.model.js';
import ExpenseModel, {
  type Expense,
  type ExpenseDocument,
} from '../models/expense.model.js';
import { ServiceError } from './service.error';

/**
 * Input shape accepted when creating a new expense.
 * Notice `category` arrives from the HTTP client as a string (the Category's ObjectId),
 * and Mongoose converts that string into an ObjectId when saving.
 */
export interface CreateExpenseInput {
  title: string;
  amount: number;
  category: string;
  date: Date | string;
  description?: string;
}

/**
 * Partial<T> makes every property optional for partial updates via PUT.
 */
export type UpdateExpenseInput = Partial<CreateExpenseInput>;

/**
 * Represents an ExpenseDocument after `.populate('category')` replaces the `category`
 * ObjectId with the full referenced Category document.
 * `Omit<ExpenseDocument, 'category'> & { category: CategoryDocument }` swaps only the `category`
 * property type while keeping all other ExpenseDocument fields intact.
 */
export type PopulatedExpenseDocument = Omit<ExpenseDocument, 'category'> & {
  category: CategoryDocument;
};

/**
 * Verifies that a Category document exists in MongoDB for the supplied category ID.
 * - Accepts: `categoryId` string.
 * - Returns: A Promise that resolves if the category exists, or rejects with 404 ServiceError / CastError.
 * - Database work: Runs `Category.findById(categoryId)`.
 */
async function ensureCategoryExists(categoryId: string): Promise<void> {
  // Check whether the category exists before creating or updating an expense.
  // This prevents expenses from referencing a category that isn't in the database.
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new ServiceError(`Category with id '${categoryId}' not found`, 404);
  }
}

/**
 * Creates a new expense linked to an existing Category.
 * - Accepts: `data` (`CreateExpenseInput`) containing expense fields and a `category` ObjectId string.
 * - Returns: A Promise resolving to the saved expense populated with its category details.
 * - Database work: Validates the category via `Category.findById`, inserts via `ExpenseModel.create()`,
 *   and populates `category` (`name` and `description`).
 */
export async function createExpense(
  data: CreateExpenseInput
): Promise<PopulatedExpenseDocument> {
  if (data.category) {
    await ensureCategoryExists(data.category);
  }

  const createdExpense = await ExpenseModel.create(data);
  return createdExpense.populate<{ category: CategoryDocument }>(
    'category',
    'name description'
  );
}

/**
 * Retrieves all expenses with their referenced category details populated.
 * - Accepts: No arguments.
 * - Returns: A Promise resolving to an array of `PopulatedExpenseDocument` sorted newest-first.
 * - Database work: Runs `ExpenseModel.find().populate('category', 'name description').sort(...)`.
 *   `.populate()` executes a second query behind the scenes to fetch matching Category docs
 *   and replaces each expense's `category` ObjectId with `{ _id, name, description }`.
 */
export async function getAllExpenses(): Promise<PopulatedExpenseDocument[]> {
  return ExpenseModel.find()
    .populate<{ category: CategoryDocument }>('category', 'name description')
    .sort({ date: -1, createdAt: -1 });
}

/**
 * Retrieves a single expense by ID with its category details populated.
 * - Accepts: `id` string of the expense.
 * - Returns: A Promise resolving to the populated expense, or `null` if not found.
 * - Database work: Runs `ExpenseModel.findById(id).populate('category', 'name description')`.
 */
export async function getExpenseById(
  id: string
): Promise<PopulatedExpenseDocument | null> {
  return ExpenseModel.findById(id).populate<{ category: CategoryDocument }>(
    'category',
    'name description'
  );
}

/**
 * Updates an existing expense and validates a newly supplied category ID if provided.
 * - Accepts: `id` string of the expense and `updates` (`UpdateExpenseInput`).
 * - Returns: A Promise resolving to the updated populated expense, or `null` if not found.
 * - Database work: If `updates.category` is supplied, validates it in `categories`, then runs
 *   `ExpenseModel.findByIdAndUpdate()` with `returnDocument: 'after'`, `runValidators: true`, and `.populate()`.
 */
export async function updateExpense(
  id: string,
  updates: UpdateExpenseInput
): Promise<PopulatedExpenseDocument | null> {
  if (updates.category !== undefined) {
    await ensureCategoryExists(updates.category);
  }

  // `Partial<Record<keyof Expense, unknown>>` builds a safe dictionary whose keys must
  // belong to `Expense`, ensuring only expected fields are passed to MongoDB.
  const allowedUpdates: Partial<Record<keyof Expense, unknown>> = {};

  if (updates.title !== undefined) allowedUpdates.title = updates.title;
  if (updates.amount !== undefined) allowedUpdates.amount = updates.amount;
  if (updates.category !== undefined) allowedUpdates.category = updates.category;
  if (updates.date !== undefined) allowedUpdates.date = updates.date;
  if (updates.description !== undefined) {
    allowedUpdates.description = updates.description;
  }

  return ExpenseModel.findByIdAndUpdate(id, allowedUpdates, {
    returnDocument: 'after',
    runValidators: true,
  }).populate<{ category: CategoryDocument }>('category', 'name description');
}

/**
 * Deletes an expense by its MongoDB ObjectId.
 * - Accepts: `id` string of the expense to delete.
 * - Returns: A Promise resolving to the deleted `ExpenseDocument`, or `null` if not found.
 * - Database work: Runs `ExpenseModel.findByIdAndDelete(id)`.
 */
export async function deleteExpense(
  id: string
): Promise<ExpenseDocument | null> {
  return ExpenseModel.findByIdAndDelete(id);
}
//things changed after we introduced relationship between category and expense 
