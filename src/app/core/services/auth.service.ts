import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$: Observable<boolean> = this.isAuthenticatedSubject.asObservable();

  constructor(private router: Router) {
    // Listen for storage changes (in case user logs out in another tab)
    window.addEventListener('storage', (event) => {
      if (event.key === 'authToken') {
        this.isAuthenticatedSubject.next(this.hasToken());
        if (!this.hasToken()) {
          this.router.navigate(['/login']);
        }
      }
    });
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('authToken');
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }

  setAuthToken(token: string): void {
    localStorage.setItem('authToken', token);
    this.isAuthenticatedSubject.next(true);
  }

  setUserData(userName: string, userType: string): void {
    localStorage.setItem('userName', userName);
    localStorage.setItem('userType', userType);
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userName');
    localStorage.removeItem('userType');
    this.isAuthenticatedSubject.next(false);
    
    this.router.navigate(['/login'], { replaceUrl: true }).then(() => {
      // Prevent back button navigation
      window.history.pushState(null, '', window.location.href);
      window.onpopstate = () => {
        window.history.pushState(null, '', window.location.href);
      };
    });
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getUserName(): string | null {
    return localStorage.getItem('userName');
  }

  getUserType(): string | null {
    return localStorage.getItem('userType');
  }
}