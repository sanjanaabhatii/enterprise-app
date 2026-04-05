import { Routes } from '@angular/router';
import { LoginComponent } from './feature/auth/login/login.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './feature/dashboard/dashboard.component';
import { ChangePasswordComponent } from './feature/auth/change-password/change-password.component';
import { UserListComponent } from './feature/Users/user-list/user-list.component';
import { CreateUserComponent } from './feature/Users/create-user/create-user.component';
import { SimCardDetailsComponent } from './feature/SimCards/sim-card-details/sim-card-details.component';
import { OrganizationDetailsComponent } from './feature/organization/organization-details/organization-details.component';
import { CreateOrganizationComponent } from './feature/organization/create-organization/create-organization.component';
import { ForgotPasswordComponent } from './feature/auth/forgot-password/forgot-password.component';
import { ReportsComponent } from './feature/reports/reports.component';
import { authGuard, loginGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { 
    path: 'login', 
    component: LoginComponent,
    canActivate: [loginGuard] // Prevent accessing login if already logged in
  },
  { 
    path: 'forgot-password', 
    component: ForgotPasswordComponent,
    canActivate: [loginGuard]
  },
  { 
    path: 'resetPassword', 
    component: ChangePasswordComponent,
    canActivate: [loginGuard]
  },

  {
    path: 'app/layout',
    component: LayoutComponent,
    //canActivate: [authGuard], // Protect all child routes
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'UserList', component: UserListComponent  },
      { path: 'createUser', component: CreateUserComponent  },
      { path: 'SimCardList', component: SimCardDetailsComponent  },
      { path: 'OrganisationList', component: OrganizationDetailsComponent  },
      { path: 'craeteOrganisation', component: CreateOrganizationComponent  },
      { path: 'reports', component: ReportsComponent },
    ]
  },

  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' } // Redirect any unknown route to login
];
