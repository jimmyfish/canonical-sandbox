import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // If the exception response is already in the correct format (from response helpers)
    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'status' in exceptionResponse &&
      'code' in exceptionResponse &&
      'message' in exceptionResponse
    ) {
      response.status(status).json(exceptionResponse);
      return;
    }

    // Handle validation errors (array format)
    let message: string | string[] | { path: (string | number)[]; message: string }[];
    if (typeof exceptionResponse === 'string') {
      // Check if it's a JSON string (for validation errors)
      if (exceptionResponse.substring(0, 1) === '[') {
        try {
          const parsed = JSON.parse(exceptionResponse);
          if (Array.isArray(parsed)) {
            message = parsed.map((e: { message?: string } | string) => {
              if (typeof e === 'string') {
                return e;
              }
              return e.message || JSON.stringify(e);
            }) as string[];
          } else {
            message = exceptionResponse;
          }
        } catch {
          message = exceptionResponse;
        }
      } else {
        message = exceptionResponse;
      }
    } else if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      message = (exceptionResponse as { message: string | string[] }).message;
    } else {
      message = exception.message;
    }

    // Format it consistently
    response.status(status).json({
      status: 'error',
      code: status,
      message,
    });
  }
}

