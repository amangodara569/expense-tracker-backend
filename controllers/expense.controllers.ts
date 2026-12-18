//for every service function we will create a controller function that will handle the request and response
// import { Request, Response } from 'express';
// import * as expenseService from '../services/expense.services.js';
// import {
//   type CreateExpenseInput,
//   type UpdateExpenseInput,
// } from '../services/expense.services.js';
// import { type ExpenseDocument} from '../models/expense.model.js';
// import mongoose from 'mongoose';
// import {
//   handleControllerError,
//   IDNotFound,
//   type ErrorResponse,
//   type SuccessResponse,
// } from './error.controller';


//use these structures to send json reponses and data 
// interface SuccessResponse<T> {
//   status: string;
//   message?: string;
//   count?: number;
//   data: T;
// }
// interface ErrorResponse {
//   status: 'error';
//   message: string;
// }
//what does<response<ErrorResponse>> mean? It means that the response object will have a generic type of ErrorResponse, which is an interface that defines the structure of the error response. The response object will have a status property of type 'error' and a message property of type string.
// function IDNotFound(res: Response<ErrorResponse>, id: string) {
//   res.status(404).json({
//     status: 'error',
//     message: `Expense with id ${id} not found`,
//   });
// } //what dose this do? if id not found in the database, it will return a 404 error with a message saying that the expense with the given id was not found.

//function handle controller
//why we need it = so that we can handle the errors in a centralized way and avoid code duplication in each controller function

// function handleControllerError(res: Response<ErrorResponse>, error: unknown) {
//   //this is for mongoose cast error, which occurs when the id is not a valid ObjectId
//   if (error instanceof mongoose.Error.CastError) {
//     console.error(error);
//     res.status(400).json({
//       status: 'error',
//       message: 'Invalid value in request',
//     });
//     return;
//   }
//   //this is for mongoose validation error, which occurs when the input data does not match the schema
//   if (error instanceof mongoose.Error.ValidationError) {
//     console.error(error);
//     res.status(400).json({
//       status: 'error',
//       message: error.message,
//     });
//     return;
//   }
//   //if not in above if block , then handled by this univeral one
//   console.error(error);
//   res.status(500).json({
//     status: 'error',
//     message: 'An error occurred while processing your request',
//   });
// }   CHANGES LOCATION TO ERROR.CONTROLLER.TS

//createExpense controller
//what types of input can we get - successResponse , ErrorReesponse, actual data , , have to handle all these cases

// export async function createExpense(
//   req: Request<
//     Record<string, string>,//is this the params type? yes, it is the type of the params object in the request. In this case, it is an object with string keys and string values, which represents the parameters in the URL.
//     SuccessResponse<ExpenseDocument > | ErrorResponse,
//     CreateExpenseInput
//   >,
//   res: Response<
//     SuccessResponse<ExpenseDocument > | ErrorResponse
//   >,
// ): Promise<void> {
//   try {
//     const { title, amount, category, date, description } = req.body ?? {};//if req.body is undefined, then we will use an empty object as default value
//     const expense = await expenseService.createExpense({
//       title,
//       amount,
//       category,
//       date,
//       description,
//     });
//     res.status(201).json({
//       status: 'success',
//       message: 'Expense created successfully',
//       data: expense,
//     });
//   } catch (error) {
//      return handleControllerError(res, error);
//   }
// }

// //get all expoenses
// export async function getAllExpenses(
//     req: Request,
//     res:Response<SuccessResponse<unknown> | ErrorResponse>
// ):Promise<void>{
//     try{
//         const expenses = await expenseService.getAllExpense();
//         res.status(200).json({
//             status: "success",
//             count: expenses.length,
//             data: expenses
//         });
//     }catch(error){
//         return handleControllerError(res, error);
//     }
// }

// //get expense by id
// export async function getExpenseById(
//     req:Request<{id: string}>,
//     res:Response<SuccessResponse<unknown> | ErrorResponse>
// ):Promise<void>{
//     try{
//         const {id} = req.params;
//         const expense = await expenseService.getExpenseById(id);
//         //we created an id not found function to handle this case
//         if(!expense){
//             return IDNotFound(res, id);
//         }
//         res.status(200).json({
//             status:"success",
//             //count: expense.length, doesnt make sense for object
//             data:expense
//         })
//     }catch(error){
//         return handleControllerError(res,error);
//     }
// }

// //for updateExpenseById

// export async function updateExpenseById(
//     req: Request<{id: string}, SuccessResponse<unknown> | ErrorResponse , UpdateExpenseInput>,
//     res: Response<SuccessResponse<unknown> | ErrorResponse>
// ):Promise<void>{
//     try{
//         const {id} = req.params;
//         const {title, amount, category, date, description} = req.body ?? {};
//         const expense = await expenseService.updateExpenseById(id, {
//             title,
//             amount,
//             category,
//             date,
//             description
//         });
//         if(!expense){
//             return IDNotFound(res, id);
//         }
//         res.status(200).json({
//             status:"success",
//             message: "Expense updated successfully",
//             data: expense
//         })  
//   }catch(error){
//     return handleControllerError(res, error);
//   }
// }

// //for delete expense by id
// export async function deleteExpenseById(
//     req: Request<{id: string}>,
//     res: Response<SuccessResponse<unknown> | ErrorResponse>
// ): Promise<void>{
//     try{
//         const {id} = req.params;
//         const deleteExpense = await expenseService.deleteExpenseById(id);
//         if(!deleteExpense){
//             return IDNotFound(res, id);
//         }
//         res.status(200).json({
//             status:"success",
//             message: "Expense deleted successfully",
//             data: deleteExpense
//         })
//     }catch(error) {
//         return handleControllerError(res, error);
//     }
// }
import type { Request, Response } from 'express';
import type { ExpenseDocument } from '../models/expense.model';
import * as expenseService from '../services/expense.services';
import type {
  CreateExpenseInput,
  PopulatedExpenseDocument,
  UpdateExpenseInput,
} from '../services/expense.services';
import {
  handleControllerError,
  IDNotFound,
  type ErrorResponse,
  type SuccessResponse,
} from './error.controller';

/**
 * Handles POST /api/v1/expenses.
 * Extracts expense fields (including `category` ID), calls the service to verify the category
 * exists and save the expense, and returns HTTP 201 Created.
 */
export async function createExpense(
  req: Request<
    Record<string, string>,
    SuccessResponse<PopulatedExpenseDocument> | ErrorResponse,
    CreateExpenseInput
  >,
  res: Response<SuccessResponse<PopulatedExpenseDocument> | ErrorResponse>
): Promise<Response> {
  try {
    const { title, amount, category, date, description } = req.body ?? {};
    const expense = await expenseService.createExpense({
      title,
      amount,
      category,
      date,
      description,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Expense created successfully',
      data: expense,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

/**
 * Handles GET /api/v1/expenses.
 * Returns all expenses with their populated category information.
 */
export async function getAllExpenses(
  _req: Request,
  res: Response<SuccessResponse<PopulatedExpenseDocument[]> | ErrorResponse>
): Promise<Response> {
  try {
    const expenses = await expenseService.getAllExpenses();

    return res.status(200).json({
      status: 'success',
      count: expenses.length,
      data: expenses,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

/**
 * Handles GET /api/v1/expenses/:id.
 * Returns one populated expense by ID, or 404 if not found.
 */
export async function getExpenseById(
  req: Request<{ id: string }>,
  res: Response<SuccessResponse<PopulatedExpenseDocument> | ErrorResponse>
): Promise<Response> {
  try {
    const expense = await expenseService.getExpenseById(req.params.id);
    if (!expense) {
      return IDNotFound(res, 'Expense', req.params.id);
    }

    return res.status(200).json({
      status: 'success',
      data: expense,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

/**
 * Handles PUT /api/v1/expenses/:id.
 * Updates an expense (validating a new category ID if provided) and returns the populated result.
 */
export async function updateExpense(
  req: Request<
    { id: string },
    SuccessResponse<PopulatedExpenseDocument> | ErrorResponse,
    UpdateExpenseInput
  >,
  res: Response<SuccessResponse<PopulatedExpenseDocument> | ErrorResponse>
): Promise<Response> {
  try {
    const { title, amount, category, date, description } = req.body ?? {};
    const updatedExpense = await expenseService.updateExpense(req.params.id, {
      title,
      amount,
      category,
      date,
      description,
    });

    if (!updatedExpense) {
      return IDNotFound(res, 'Expense', req.params.id);
    }

    return res.status(200).json({
      status: 'success',
      message: 'Expense updated successfully',
      data: updatedExpense,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}

/**
 * Handles DELETE /api/v1/expenses/:id.
 * Deletes an expense by ID, or returns 404 if it does not exist.
 */
export async function deleteExpense(
  req: Request<{ id: string }>,
  res: Response<SuccessResponse<ExpenseDocument> | ErrorResponse>
): Promise<Response> {
  try {
    const deletedExpense = await expenseService.deleteExpense(req.params.id);
    if (!deletedExpense) {
      return IDNotFound(res, 'Expense', req.params.id);
    }

    return res.status(200).json({
      status: 'success',
      message: 'Expense deleted successfully',
      data: deletedExpense,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
}
