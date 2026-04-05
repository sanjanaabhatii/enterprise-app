import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay, mergeMap, materialize, dematerialize } from 'rxjs/operators';

@Injectable()
export class MockBackendInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { url, method, body } = request;

    return of(null).pipe(
      mergeMap(() => {
        if (this.isUrl(url, '/api/login') && method === 'POST') {
          return this.login(body);
        }

        if (this.isUrl(url, '/api/UpdatePassword') && method === 'POST') {
          return this.changePassword();
        }

        if (this.isUrl(url, '/api/ResetPassword') && method === 'POST') {
          return this.forgotPassword();
        }

        if (this.isUrl(url, '/Home/GetUsers/GetUsers') && method === 'GET') {
          return this.getUsers();
        }

        if (this.isUrl(url, '/Home/GetSims/GetSims') && method === 'GET') {
          return this.getSims();
        }

        if (this.isUrl(url, '/Home/getNotifications') && method === 'GET') {
          return this.getNotifications();
        }

        if (this.isUrl(url, '/Account/ListSubOrganizations') && method === 'GET') {
          return this.getOrganizations();
        }

        if (this.isUrl(url, '/Account/CreateSubOrganization') && method === 'POST') {
          return this.createOrganization(body);
        }

        if (this.isUrl(url, '/Account/UpdateSubOrganization') && method === 'PATCH') {
          return this.updateOrganization(url, body);
        }

        if (this.isUrl(url, '/Account/DeleteSubOrganization') && method === 'DELETE') {
          return this.deleteOrganization(url);
        }

        if (this.isUrl(url, '/Home/ChangeSimStatus') && method === 'POST') {
          return this.postSimStatus(body);
        }

        if (this.isUrl(url, '/Home/ChangeSimDataStatus') && method === 'POST') {
          return this.postDataStatus(body);
        }

        if (this.isUrl(url, '/api/users') && method === 'POST') {
          return this.createUser(body);
        }

        if (this.isUrl(url, '/api/Report/GenerateReport') && method === 'POST') {
          return this.generateReport(body);
        }

        return next.handle(request);
      }),
      delay(300),
      materialize(),
      dematerialize()
    );
  }

  private isUrl(requestUrl: string, path: string): boolean {
    return requestUrl.endsWith(path) || requestUrl.includes(path);
  }

  private login(body: any) {
    const response = {
      token: 'mock-jwt-token',
      firstName: 'John',
      lastName: 'Doe',
      userType: 'Admin',
      role: 'Admin'
    };
    return of(new HttpResponse({ status: 200, body: response }));
  }

  private changePassword() {
    return of(new HttpResponse({ status: 200, body: 'Password changed successfully' }));
  }

  private forgotPassword() {
    return of(new HttpResponse({ status: 200, body: 'Password reset email sent' }));
  }

  private getUsers() {
    const users = [
      { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', role: 'Admin', dateJoined: '2023-01-01', organization: 'Org1' },
      { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', role: 'User', dateJoined: '2023-02-01', organization: 'Org1' }
    ];
    return of(new HttpResponse({ status: 200, body: users }));
  }

  private getSims() {
    const sims = [
      { iccid: '123456789', label: 'Sim1', description: 'Test Sim', subscription: { subscriptionStatus: 'ACTIVE' } },
      { iccid: '987654321', label: 'Sim2', description: 'Test Sim 2', subscription: { subscriptionStatus: 'INACTIVE' } }
    ];
    return of(new HttpResponse({ status: 200, body: sims }));
  }

  private getNotifications() {
    const notifications = [
      { type: 'INFO', sourceType: 'SIM', source: '123', date: '2023-01-01', object: 'Sim1', state: 'ACTIVE', value: 'Updated' }
    ];
    return of(new HttpResponse({ status: 200, body: notifications }));
  }

  private getOrganizations() {
    const organizations = [
      { id: '1', name: 'Org1', password: 'pass', company_description: 'Desc', email: 'org@example.com', contact_phone: '1234567890', role: 'Admin', metadata: {} },
      { id: '2', name: 'Org2', password: 'pass', company_description: 'Desc2', email: 'org2@example.com', contact_phone: '0987654321', role: 'User', metadata: {} }
    ];
    return of(new HttpResponse({ status: 200, body: organizations }));
  }

  private createOrganization(body: any) {
    const response = { id: String(Math.floor(Math.random() * 10000)), ...body };
    return of(new HttpResponse({ status: 201, body: response }));
  }

  private updateOrganization(url: string, body: any) {
    const id = url.split('/').pop() || '0';
    const response = { id, ...body };
    return of(new HttpResponse({ status: 200, body: response }));
  }

  private deleteOrganization(url: string) {
    return of(new HttpResponse({ status: 204, body: {} }));
  }

  private postSimStatus(body: any) {
    return of(new HttpResponse({ status: 200, body: { status: 'updated', ...body } }));
  }

  private postDataStatus(body: any) {
    return of(new HttpResponse({ status: 200, body: { status: 'updated', ...body } }));
  }

  private createUser(body: any) {
    const response = { id: String(Math.floor(Math.random() * 10000)), ...body };
    return of(new HttpResponse({ status: 201, body: response }));
  }

  private generateReport(body: any) {
    const report = { reportId: '123', status: 'generated', request: body };
    return of(new HttpResponse({ status: 200, body: report }));
  }
}
