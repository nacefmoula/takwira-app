import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, retryWhen, concatMap, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ErrorHandlerService } from '../services/error-handler.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private errorHandler: ErrorHandlerService,
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      retryWhen(errors =>
        errors.pipe(
          concatMap((error: HttpErrorResponse, index) => {
            if (index < 3 && this.errorHandler.shouldRetry(error)) {
              const delay = this.errorHandler.getRetryDelay(index);
              return timer(delay);
            }
            return throwError(() => error);
          }),
          take(3)
        )
      ),
      catchError((error: HttpErrorResponse) => {
        this.handleGlobalErrors(error);
        return throwError(() => error);
      })
    );
  }

  private handleGlobalErrors(error: HttpErrorResponse): void {
    switch (error.status) {
      case 401:
        // Handle unauthorized - clear auth and redirect to login
        this.authService.logout();
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: this.router.url }
        });
        break;

      case 403:
        // Handle forbidden - user doesn't have permission
        this.router.navigate(['/']);
        break;

      case 0:
        // Network error - don't flood user with notifications
        if (!this.isNetworkErrorAlreadyShown()) {
          this.errorHandler.handleAndNotify(
            error,
            'Network Connection',
            'Connection Problem'
          );
          this.setNetworkErrorShown();
        }
        break;

      case 500:
      case 502:
      case 503:
      case 504:
        // Server errors - show generic message
        this.errorHandler.handleAndNotify(
          error,
          'Server Communication',
          'Server Error'
        );
        break;
    }
  }

  private isNetworkErrorAlreadyShown(): boolean {
    const key = 'network_error_shown';
    const timestamp = localStorage.getItem(key);
    if (!timestamp) return false;

    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
    return parseInt(timestamp) > fiveMinutesAgo;
  }

  private setNetworkErrorShown(): void {
    localStorage.setItem('network_error_shown', Date.now().toString());
  }
}

// Provider function for Angular's new injection system
export function provideErrorInterceptor() {
  return {
    provide: HTTP_INTERCEPTORS,
    useClass: ErrorInterceptor,
    multi: true
  };
}
