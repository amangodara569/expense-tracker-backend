/**
 * Custom error class used by services to attach an HTTP status code
 * (such as 404 Not Found or 409 Conflict) without importing Express into the service layer.
 */

export class ServiceError extends Error{
    public readonly statusCode: number;

    constructor(message: string, statusCode: number){
        super(message);
        this.name = 'ServiceError'; // Set the error name to 'ServiceError' for easier identification
        this.statusCode = statusCode;
    }
}