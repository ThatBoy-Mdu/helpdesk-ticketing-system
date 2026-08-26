import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  catchError,
  Observable,
  tap,
  throwError,
} from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AuthUser,
  LoginRequest,
  LoginResponse,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly accessTokenKey = 'helpdesk.accessToken';
  private readonly userKey = 'helpdesk.user';

  private readonly accessTokenSignal = signal<string | null>(
    localStorage.getItem(this.accessTokenKey),
  );

  private readonly userSignal = signal<AuthUser | null>(
    this.loadUser(),
  );

  readonly currentUser = this.userSignal.asReadonly();

  readonly isAuthenticated = computed(
    () => this.accessTokenSignal() !== null,
  );

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(
        `${environment.apiUrl}/auth/login`,
        credentials,
      )
      .pipe(
        tap((response: LoginResponse) => {
          localStorage.setItem(
            this.accessTokenKey,
            response.accessToken,
          );

          localStorage.setItem(
            this.userKey,
            JSON.stringify(response.user),
          );

          this.accessTokenSignal.set(response.accessToken);
          this.userSignal.set(response.user);
        }),
      );
  }

  initializeSession(): Observable<AuthUser> {
    const accessToken = this.getAccessToken();
    
    if (!accessToken) {
        return throwError(() => new Error('No access token available.'));
    }
    
    return this.loadCurrentUser().pipe(
        catchError((error: unknown) => {
            this.logout();
            
            return throwError(() => error);
        }),
    );
}

  loadCurrentUser(): Observable<AuthUser> {
    return this.http
      .get<AuthUser>(`${environment.apiUrl}/auth/me`)
      .pipe(
        tap((user: AuthUser) => {
          localStorage.setItem(
            this.userKey,
            JSON.stringify(user),
          );

          this.userSignal.set(user);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.userKey);

    this.accessTokenSignal.set(null);
    this.userSignal.set(null);
  }

  getAccessToken(): string | null {
    return this.accessTokenSignal();
  }

  getCurrentUser(): AuthUser | null {
    return this.userSignal();
  }

  private loadUser(): AuthUser | null {
    const storedUser = localStorage.getItem(this.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem(this.userKey);
      return null;
    }
  }
}