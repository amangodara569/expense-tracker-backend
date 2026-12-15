//for every service function we will create a controller function that will handle the request and response
import { Request, Response } from 'express';
import * as expenseService from '../services/expense.services.js';
import { type CreateExpenseInput, type UpdateExpenseInput } from '../services/expense.services.js';



interface SuccessResponse<T> {
    status: string;
    message?: string;
    count?: number;
    data: T;
}
interface ErrorResponse{
    status: 'error';
    message: string;
}
//what does<response<ErrorResponse>> mean? It means that the response object will have a generic type of ErrorResponse, which is an interface that defines the structure of the error response. The response object will have a status property of type 'error' and a message property of type string.
function IDNotFound(res: Response<ErrorResponse>, id: string) {
    res.status(404).json({
        status: 'error',
        message: `Expense with id ${id} not found`,
    });
}//what dose this do? if id not found in the database, it will return a 404 error with a message saying that the expense with the given id was not found.

//left to complete 