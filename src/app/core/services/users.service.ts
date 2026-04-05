import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApiEndpoints } from '../../core/api-endPoint';
import { Observable } from 'rxjs';
import { DashboardSimData, NotificationData, OrganizationDetailsOrganization, User } from '../../modal/types';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(ApiEndpoints.userList());
  }

  getSims(): Observable<DashboardSimData[]> {
    return this.http.get<DashboardSimData[]>(ApiEndpoints.getSimList());
  }

  getListOrganisation(): Observable<OrganizationDetailsOrganization[]> {
    return this.http.get<OrganizationDetailsOrganization[]>(ApiEndpoints.getListOrganisationList());
  }

  createSubOrganization(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.createSubOrganization(), body);
  }

  updateSubOrganization(id: any, body: any): Observable<any> {
    return this.http.patch<any>(ApiEndpoints.UpdateSubOrganization(id), body);
  }

  deleteSubOrganization(id: any): Observable<any> {
    return this.http.delete<any>(ApiEndpoints.deleteSubOrganization(id));
  }

  postSimStatus(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.postSimStatus(), body);
  }

  postDataStatus(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.postDataStatus(), body);
  }

  createUser(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.createUser(), body);
  }

  getNotifications(): Observable<NotificationData[]> {
    return this.http.get<NotificationData[]>(ApiEndpoints.notifications());
  }

  generateReport(body: any): Observable<any> {
    return this.http.post<any>(ApiEndpoints.generateReport(), body);
  }
}

