import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiEndpoints } from '../api-endPoint';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  constructor(private http: HttpClient) {}

  login(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.login(), body);
  }

  changePassword(body: any): Observable<string> {
    return this.http.post<string>(ApiEndpoints.changePassword(), body, { responseType: 'text' as 'json' });
  }

  forgotPassword(body: any): Observable<string> {
    return this.http.post<string>(ApiEndpoints.forgotPassword(), body, { responseType: 'text' as 'json' });
  }
}