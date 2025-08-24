import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { NotificationService } from './notification.service';

export interface ApiError {
  message: string;
  status: number;
  statusText: string;
  userMessage: string;
  actionRequired?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  constructor(private notificationService: NotificationService) {}

  /**
   * Handles HTTP errors and returns a standardized error object
   */
  handleHttpError(error: HttpErrorResponse, context?: string): ApiError {
    const apiError: ApiError = {
      message: error.message || 'Unknown error occurred',
      status: error.status || 0,
      statusText: error.statusText || 'Unknown Error',
      userMessage: this.getUserFriendlyMessage(error, context),
      actionRequired: this.getActionRequired(error)
    };

    // Log the error for debugging
    console.error(`API Error [${context || 'Unknown Context'}]:`, {
      status: apiError.status,
      statusText: apiError.statusText,
      message: apiError.message,
      url: error.url,
      body: error.error
    });

    return apiError;
  }

  /**
   * Shows user-friendly error notification
   */
  showErrorNotification(error: ApiError, title?: string): void {
    const errorTitle = title || this.getErrorTitle(error.status);
    this.notificationService.error(errorTitle, error.userMessage);
  }

  /**
   * Handles error and shows notification in one call
   */
  handleAndNotify(error: HttpErrorResponse, context?: string, customTitle?: string): ApiError {
    const apiError = this.handleHttpError(error, context);
    this.showErrorNotification(apiError, customTitle);
    return apiError;
  }

  /**
   * Creates an RxJS error handler function
   */
  createErrorHandler(context: string, showNotification = true) {
    return (error: HttpErrorResponse): Observable<never> => {
      const apiError = this.handleHttpError(error, context);

      if (showNotification) {
        this.showErrorNotification(apiError);
      }

      return throwError(() => apiError);
    };
  }

  private getUserFriendlyMessage(error: HttpErrorResponse, context?: string): string {
    const operation = context || 'operation';

    switch (error.status) {
      case 0:
        return 'Unable to connect to the server. Please check your internet connection and try again.';

      case 400:
        return error.error?.message || `Invalid request. Please check your input and try again.`;

      case 401:
        return 'Your session has expired. Please log in again to continue.';

      case 403:
        return 'You do not have permission to perform this action.';

      case 404:
        return `The requested resource could not be found. It may have been deleted or moved.`;

      case 409:
        return error.error?.message || 'This action conflicts with existing data. Please try again.';

      case 422:
        return error.error?.message || 'The submitted data is invalid. Please check your input.';

      case 429:
        return 'Too many requests. Please wait a moment before trying again.';

      case 500:
        return 'A server error occurred. Please try again later or contact support if the problem persists.';

      case 502:
      case 503:
      case 504:
        return 'The service is temporarily unavailable. Please try again in a few minutes.';

      default:
        if (error.status >= 400 && error.status < 500) {
          return error.error?.message || `Failed to complete ${operation}. Please check your input and try again.`;
        } else if (error.status >= 500) {
          return `A server error occurred while processing your ${operation}. Please try again later.`;
        } else {
          return error.error?.message || `An unexpected error occurred during ${operation}. Please try again.`;
        }
    }
  }

  private getActionRequired(error: HttpErrorResponse): string | undefined {
    switch (error.status) {
      case 401:
        return 'LOGIN_REQUIRED';
      case 403:
        return 'PERMISSION_DENIED';
      case 404:
        return 'RESOURCE_NOT_FOUND';
      case 429:
        return 'RATE_LIMITED';
      case 500:
      case 502:
      case 503:
      case 504:
        return 'SERVER_ERROR';
      default:
        return undefined;
    }
  }

  private getErrorTitle(status: number): string {
    switch (status) {
      case 0:
        return 'Connection Error';
      case 400:
        return 'Invalid Request';
      case 401:
        return 'Authentication Required';
      case 403:
        return 'Access Denied';
      case 404:
        return 'Not Found';
      case 409:
        return 'Conflict';
      case 422:
        return 'Validation Error';
      case 429:
        return 'Too Many Requests';
      case 500:
        return 'Server Error';
      case 502:
      case 503:
      case 504:
        return 'Service Unavailable';
      default:
        return 'Error';
    }
  }

  /**
   * Validates API response structure
   */
  validateResponse<T>(response: any, expectedFields: string[]): T {
    const missingFields = expectedFields.filter(field => !(field in response));

    if (missingFields.length > 0) {
      throw new Error(`Invalid API response: Missing required fields: ${missingFields.join(', ')}`);
    }

    return response as T;
  }

  /**
   * Retry mechanism for failed requests
   */
  shouldRetry(error: HttpErrorResponse): boolean {
    // Retry on network errors and server errors
    return error.status === 0 || error.status >= 500;
  }

  /**
   * Get retry delay based on attempt number
   */
  getRetryDelay(attempt: number): number {
    return Math.min(1000 * Math.pow(2, attempt), 10000); // Exponential backoff with max 10s
  }
}
