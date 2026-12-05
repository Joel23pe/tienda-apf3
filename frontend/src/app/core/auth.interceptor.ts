import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const esRutaAuth = req.url.startsWith('/api/auth/');

  const conToken = (r: HttpRequest<unknown>) =>
    auth.token && !esRutaAuth ? r.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } }) : r;

  return next(conToken(req)).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !esRutaAuth) {
        return auth.refresh().pipe(
          switchMap(() => next(conToken(req))),
          catchError((e) => {
            auth.limpiar();
            router.navigate(['/login']);
            return throwError(() => e);
          }),
        );
      }
      return throwError(() => err);
    }),
  );
};