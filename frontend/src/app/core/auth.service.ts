import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, firstValueFrom, shareReplay, tap } from 'rxjs';
import { Sesion } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly estado = signal<Sesion | null>(null);
  private enCurso$?: Observable<Sesion>;

  readonly sesion = this.estado.asReadonly();
  readonly autenticado = computed(() => this.estado() !== null);
  readonly esAdmin = computed(() => this.estado()?.roles.includes('ROLE_ADMIN') ?? false);

  get token(): string | null {
    return this.estado()?.token ?? null;
  }

  login(username: string, password: string): Observable<Sesion> {
    return this.http
      .post<Sesion>('/api/auth/signin', { username, password }, { withCredentials: true })
      .pipe(tap((s) => this.estado.set(s)));
  }

  refresh(): Observable<Sesion> {
    if (!this.enCurso$) {
      this.enCurso$ = this.http
        .post<Sesion>('/api/auth/refresh', {}, { withCredentials: true })
        .pipe(
          tap((s) => this.estado.set(s)),
          finalize(() => (this.enCurso$ = undefined)),
          shareReplay(1),
        );
    }
    return this.enCurso$;
  }

  async restaurar(): Promise<void> {
    try {
      await firstValueFrom(this.refresh());
    } catch {
      this.estado.set(null);
    }
  }

  logout(): Observable<unknown> {
    return this.http
      .post('/api/auth/logout', {}, { withCredentials: true })
      .pipe(finalize(() => this.limpiar()));
  }

  limpiar(): void {
    this.estado.set(null);
  }
}
