//define all response types here only 

import {Response} from 'express';
import mongoose from 'mongoose';
import { ServiceError } from '../services/service.error';

export interface SuccessResponse<T>{
    data:T;
    message?: string;
    status: 'success';
    count?: number;
}
export interface ErrorResponse{
    status:'error';
    message?: string;
}
interface MongoDuplicateKeyError{
    code: number;
    keyValue?: Record<string, unknown>;
}

function isMongoDuplicateKeyError(
  error: unknown
): error is MongoDuplicateKeyError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 11000
  );
}


/**
 * Centralizes error translation from Mongoose / services into HTTP status codes.
 */
export function handleControllerError(
  res: Response<ErrorResponse>,
  error: unknown
): Response {
  if (error instanceof ServiceError) {
    return res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      status: 'error',
      message: messages.join(', '),
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      status: 'error',
      message: `Invalid ${error.path}: ${String(error.value)}`,
    });
  }

  if (isMongoDuplicateKeyError(error)) {
    return res.status(409).json({
      status: 'error',
      message: 'A record with that unique value already exists',
    });
  }

  console.error('Unexpected controller error:', error);
  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
}



export const IDNotFound(
    res: Response<ErrorResponse>,
    resource: 'Category' | 'Expense',
    id: string,
):Response{
    return res.status(404).json({
        status: 'error',
        message: `${resource} with id ${id} not found`,
    });
}

