import { inject } from '@angular/core';
import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService, AuthUser } from '../services/auth.service';

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<AuthUser | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const backend = inject(HttpBackend);

  const addBearer = (token: string) =>
    req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  const token = authService.getUser()?.accessToken;
  const authedReq = token ? addBearer(token) : req;

  return next(authedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || req.url.includes('/api/auth/refresh')) {
        return throwError(() => error);
      }

      if (isRefreshing) {
        return refreshSubject.pipe(
          filter((user) => user !== null),
          take(1),
          switchMap((user) => next(addBearer(user!.accessToken)))
        );
      }

      isRefreshing = true;
      refreshSubject.next(null);

      const refreshToken = authService.getUser()?.refreshToken;
      if (!refreshToken) {
        isRefreshing = false;
        authService.logout();
        router.navigate(['/login']);
        return throwError(() => error);
      }

      const http = new HttpClient(backend);
      return http.post<AuthUser>('/api/auth/refresh', { refreshToken }).pipe(
        switchMap((newUser) => {
          isRefreshing = false;
          authService.setUser(newUser);
          refreshSubject.next(newUser);
          return next(addBearer(newUser.accessToken));
        }),
        catchError((refreshError: HttpErrorResponse) => {
          isRefreshing = false;
          authService.logout();
          router.navigate(['/login']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};
