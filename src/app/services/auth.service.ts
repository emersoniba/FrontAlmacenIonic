import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Storage } from '@ionic/storage-angular';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { LoginRequest, LoginResponse,RegisterRequest } from '../models/usuario.model'

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private storage: Storage | null = null;
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private jwtHelper = new JwtHelperService();

  constructor(
    private http: HttpClient,
    private storageService: Storage,
    private router: Router
  ) {
    this.init();
  }

  async init() {
    this.storage = await this.storageService.create();
    await this.loadUserFromStorage();
  }

  private async loadUserFromStorage() {
    const token = await this.storage?.get('access_token');
    const user = await this.storage?.get('user');
    if (token && !this.jwtHelper.isTokenExpired(token)) {
      this.currentUserSubject.next(user);
    } else {
      await this.logout();
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login/`, credentials).pipe(
      tap(async (response) => {
        await this.storage?.set('access_token', response.access);
        await this.storage?.set('refresh_token', response.refresh);
        await this.storage?.set('user', response.user);
        this.currentUserSubject.next(response.user);
      })
    );
  }

  register(userData: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/register/`, userData).pipe(
      tap(async (response) => {
        await this.storage?.set('access_token', response.access);
        await this.storage?.set('refresh_token', response.refresh);
        await this.storage?.set('user', response.user);
        this.currentUserSubject.next(response.user);
      })
    );
  }

  refreshToken(): Observable<any> {
    return this.http.post(`${this.apiUrl}/refresh/`, {
      refresh: this.getRefreshToken()
    }).pipe(
      tap(async (response: any) => {
        await this.storage?.set('access_token', response.access);
      })
    );
  }

  async logout() {
    const refreshToken = await this.getRefreshToken();
    if (refreshToken) {
      this.http.post(`${this.apiUrl}/logout/`, { refresh: refreshToken }).subscribe();
    }
    await this.storage?.remove('access_token');
    await this.storage?.remove('refresh_token');
    await this.storage?.remove('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): Promise<string | null> {
    return this.storage?.get('access_token') || Promise.resolve(null);
  }

  async getRefreshToken(): Promise<string | null> {
    return await this.storage?.get('refresh_token') || null;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    if (!token) return false;
    return !this.jwtHelper.isTokenExpired(token);
  }

  getCurrentUser() {
    return this.currentUserSubject.value;
  }
}