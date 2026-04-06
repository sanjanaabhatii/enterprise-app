# Enterprise Web - SIM Card Management System

An enterprise-level Angular application for managing SIM cards, users, organizations, and generating comprehensive reports. The system provides a complete solution for SIM card lifecycle management with role-based access control and detailed analytics.

This application is designed to manage enterprise-level SIM card operations, including allocation, tracking, user management, and reporting. It provides a centralized dashboard for monitoring SIM usage and organizational hierarchy.

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Building for Production](#building-for-production)
- [API Integration](#api-integration)
- [Technologies Used](#technologies-used)
- [Authentication & Authorization](#authentication--authorization)
- [Project Architecture](#project-architecture)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Features
- **User Authentication**: Secure login with JWT token-based authentication
- **SIM Card Management**: Create, view, and manage SIM card details
- **User Management**: Create and manage system users with role-based access
- **Organization Management**: Create and manage sub-organizations
- **Reporting**: Generate comprehensive reports for SIM cards with multiple report types and formatting options
- **Dashboard**: Real-time dashboard with key metrics and quick actions
- **Change Password**: Secure password change functionality
- **Forgot Password**: Password reset mechanism

### Security Features
- Token-based authentication with JWT
- Auth guards for route protection
- Login guards to prevent authenticated users from accessing login page
- HTTP interceptors for automatic token injection
- Local storage for session management with multi-tab synchronization

## Project Structure

```
src/
├── app/
│   ├── core/                           # Core module (services, guards, interceptors)
│   │   ├── api-endPoint.ts            # API endpoint configurations
│   │   ├── guards/
│   │   │   └── auth.guard.ts          # Authentication and login guards
│   │   ├── interceptor/
│   │   │   ├── api-header/
│   │   │   │   └── api-header.interceptor.ts
│   │   │   ├── token/
│   │   │   │   └── token.interceptor.ts   # Automatic token injection
│   │   │   └── mock-backend.interceptor.ts
│   │   └── services/
│   │       ├── auth.service.ts        # Authentication service
│   │       ├── login.service.ts       # Login service
│   │       ├── users.service.ts       # User management
│   │       ├── reports.service.ts     # Report generation
│   │       └── [other services]
│   │
│   ├── feature/                        # Feature modules
│   │   ├── auth/
│   │   │   ├── login/                 # Login component
│   │   │   ├── change-password/       # Change password component
│   │   │   └── forgot-password/       # Password reset component
│   │   │
│   │   ├── dashboard/                 # Main dashboard
│   │   │
│   │   ├── organization/
│   │   │   ├── organization-details/  # View organizations
│   │   │   └── create-organization/   # Create organization
│   │   │
│   │   ├── Users/
│   │   │   ├── user-list/            # View users
│   │   │   └── create-user/          # Create user
│   │   │
│   │   ├── SimCards/
│   │   │   └── sim-card-details/     # SIM card management
│   │   │
│   │   └── reports/                  # Report generation
│   │
│   ├── layout/                         # Main layout component
│   ├── modal/
│   │   └── types.ts                  # TypeScript interfaces and types
│   ├── types/
│   │   └── login.types.ts            # Login-related types
│   │
│   ├── app.component.ts              # Root component
│   ├── app.routes.ts                 # Application routing
│   ├── app.config.ts                 # Application configuration
│   └── app.module.ts                 # Main module
│
├── assets/                             # Static assets
│   └── images/
│
├── environments/                       # Environment configurations
│   ├── environment.ts                # Production environment
│   └── environment.development.ts    # Development environment
│
├── main.ts                            # Application entry point
├── index.html                         # HTML template
├── styles.css                         # Global styles
└── styles.scss                        # Global SCSS
```

## Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher (or yarn)
- **Angular CLI**: v18.x
- **TypeScript**: v5.5 or higher
- **Modern Browser**: Chrome, Firefox, Safari, or Edge

## Installation & Setup

 Clone the Repository
 Install Dependencies

```bash
npm install
```

Environment Configuration

Update the environment files with your API server URL:

**`src/environments/environment.ts`** (Production):
```typescript
export const environment = {
  production: true,
  serverUrl: 'https://your-api-server.com/'
};
```

**`src/environments/environment.development.ts`** (Development):
```typescript
export const environment = {
  production: false,
  serverUrl: 'http://localhost:5000/'
};
```

## Running the Application

### Development Server

Run the development server for Windows:

```bash
npm start
```

The application will be available at:
- **Windows**: `https://127.0.0.1:4200`

The application will automatically reload when you make changes to source files.

### Development with Watch Mode

Watch for file changes and rebuild automatically:

```bash
npm run watch
```

## Building for Production

Create an optimized production build:

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory. Use the `--configuration production` flag for production builds.

## API Integration

### Base API Configuration

API endpoints are centralized in `src/app/core/api-endPoint.ts`:

```typescript
export const ApiEndpoints = {
  login: () => environment.serverUrl + `api/login`,
  changePassword: () => environment.serverUrl + `api/UpdatePassword`,
  forgotPassword: () => environment.serverUrl + `api/ResetPassword`,
  userList: () => environment.serverUrl + `Home/GetUsers/GetUsers`,
  getSimList: () => environment.serverUrl + `Home/GetSims/GetSims`,
  getListOrganisationList: () => environment.serverUrl + `Account/ListSubOrganizations`,
  createSubOrganization: () => environment.serverUrl + `Account/CreateSubOrganization`,
  generateReport: () => environment.serverUrl + `api/Report/GenerateReport`,
  // ... more endpoints
};
```

### HTTP Interceptors

- **Token Interceptor**: Automatically injects JWT token in request headers
- **API Header Interceptor**: Adds custom headers to API requests
- **Mock Backend Interceptor**: For development/testing purposes

## Technologies Used

### Framework & Platform
- **Angular**: v18.2.0 - Frontend framework
- **TypeScript**: v5.5 - Programming language
- **RxJS**: v7.8 - Reactive programming library

### UI & Styling
- **SCSS**: For component styling
- **SweetAlert2**: v11.26 - Beautiful alerts and dialogs

### HTTP & State Management
- **Angular HttpClient**: HTTP communication
- **RxJS BehaviorSubject**: State management

### Testing
- **Jasmine**: Testing framework
- **Karma**: Test runner
- **Jest**: Alternative test runner support

### Build Tools
- **Angular CLI**: v18.2.21 - Build tool
- **Webpack**: Module bundler (via Angular CLI)

### Development
- **Node.js**: Runtime environment

## Authentication & Authorization

### Authentication Flow

1. **Login**: User enters credentials → JWT token received from server
2. **Token Storage**: Token stored in `localStorage` with key `authToken`
3. **User Info**: User details stored with keys `userName` and `userType`
4. **Token Injection**: Token automatically injected in all API requests
5. **Multi-tab Sync**: Logout in one tab automatically logs out all tabs

### Route Guards

#### Auth Guard (`canActivate`)
Protects routes that require authentication. Redirects to login if token not found.

#### Login Guard (`canActivate`)
Prevents authenticated users from accessing login page. Redirects to dashboard if already logged in.

### Guard Implementation

```typescript
// Redirect to login if not authenticated
if (!this.authService.isLoggedIn()) {
  this.router.navigate(['/login']);
  return false;
}

// Redirect to dashboard if already logged in
if (this.authService.isLoggedIn()) {
  this.router.navigate(['/app/layout/dashboard']);
  return false;
}
```

## Project Architecture

### Component Architecture
- **Standalone Components**: All components use Angular 18 standalone API
- **Smart Components**: Container components handle logic and API calls
- **Dumb Components**: Presentational components receive data via inputs

### Service Architecture
- **Core Services**: Authorization, authentication, and HTTP communication
- **Feature Services**: Domain-specific services (Users, Reports, etc.)
- **HTTP Interceptors**: Cross-cutting concerns (token injection, headers)

### State Management
- **BehaviorSubject**: Reactive state using RxJS
- **LocalStorage**: Persistent client-side storage
- **CrossTab Communication**: Storage event listeners for multi-tab sync

## Testing

Run unit tests:

```bash
npm test
```

Tests are configured with Karma and Jasmine. Test files follow the naming convention: `*.spec.ts`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style Guidelines
- Use TypeScript strict mode
- Follow Angular style guide
- Use meaningful component and service names
- Add comments for complex logic
- Write unit tests for new features

## Project Routes

| Route | Component | Guard | Purpose |
|-------|-----------|-------|---------|
| `/login` | LoginComponent | loginGuard | User authentication |
| `/forgot-password` | ForgotPasswordComponent | loginGuard | Password reset request |
| `/resetPassword` | ChangePasswordComponent | loginGuard | Password reset confirmation |
| `/app/layout/dashboard` | DashboardComponent | authGuard | Main dashboard |
| `/app/layout/UserList` | UserListComponent | authGuard | View all users |
| `/app/layout/createUser` | CreateUserComponent | authGuard | Create new user |
| `/app/layout/SimCardList` | SimCardDetailsComponent | authGuard | Manage SIM cards |
| `/app/layout/OrganisationList` | OrganizationDetailsComponent | authGuard | View organizations |
| `/app/layout/craeteOrganisation` | CreateOrganizationComponent | authGuard | Create organization |
| `/app/layout/reports` | ReportsComponent | authGuard | Generate reports |

## System Requirements

### Development Environment
- 8GB+ RAM recommended
- Modern IDE (VS Code, WebStorm, etc.)
- Git version control

### Production Environment
- Node.js runtime or static hosting (Nginx, Apache)
- HTTPS certificate for secure communication
- API server backend

## Troubleshooting

### Common Issues

**Issue**: Port 4200 already in use
```bash
ng serve --port 4300
```

**Issue**: Module not found errors
```bash
rm -rf node_modules package-lock.json
npm install
```

**Issue**: CORS errors
- Ensure backend has proper CORS headers configured
- Check environment serverUrl configuration

**Issue**: Authentication token expired
- Token should be automatically refreshed by backend
- Check token interceptor configuration

## Support

For issues, questions, or suggestions, please create an issue in the GitHub repository.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Project**: Enterprise Web v0.0.0  
**Last Updated**: April 2026  
**Angular Version**: 18.2.0  
**Node Version**: 18.x+
