import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { LoginService } from '../../../core/services/login.service';
import { UsersService } from '../../../core/services/users.service';
import { Role, SignupForm } from '../../../modal/types';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  // Login Form
  loginForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  showError: boolean = false;
  showSuccess: boolean = false;
  isLoading: boolean = false;

  // Sign Up Modal
  showSignupModal = false;
  signupForm: FormGroup;
  isSubmitting = false;
  showPassword = false;
  showConfirmPassword = false;
  maxDate = '';
  showSuccessAlert = false;
  showErrorAlert = false;
  alertMessage = '';

  roleOptions: Role[] = [
    { id: '1', name: 'Admin' },
    { id: '2', name: 'Manager' },
    { id: '3', name: 'User' },
    { id: '4', name: 'Developer' },
    { id: '5', name: 'Support' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private loginService: LoginService,
    private usersService: UsersService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      twoFactorCode: [''],
      twoFactorRecoveryCode: ['']
    });

    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      passwordHash: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)]],
      confirmPassword: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[\d+\-\s()]+$/)]],
      dateOfBirth: ['', [Validators.required, this.dateOfBirthValidator.bind(this)]],
      isActive: [true],
      roleId: ['', Validators.required]
    }, { validators: this.passwordsMatchValidator });

    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
  }

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  get signup() {
    return this.signupForm.controls;
  }

  // Login Methods
  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.showError = false;
      this.showSuccess = false;

      const payload = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password,
        twoFactorCode: this.loginForm.value.twoFactorCode || '',
        twoFactorRecoveryCode: this.loginForm.value.twoFactorRecoveryCode || ''
      };

      this.loginService.login(payload).pipe(
        finalize(() => {
          this.isLoading = false;
        })
      ).subscribe({
        next: (response) => {
          this.showSuccess = true;
          this.successMessage = 'Login successful!';

          if (response.token) {
            localStorage.setItem('authToken', response.token);
          }

          if (response.firstName) {
            localStorage.setItem('userName', response.firstName);
          }
          if (response.userType || response.role) {
            localStorage.setItem('userType', response.userType || response.role);
          }

          setTimeout(() => {
            this.router.navigate(['/app/layout/dashboard']);
          }, 500);
        },
        error: (error) => {
          this.showError = true;
          this.errorMessage = error.error?.message || 'Login failed. Please check your credentials.';
        }
      });
    } else {
      this.markFormGroupTouched(this.loginForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Sign Up Modal Methods
  openSignupModal(): void {
    this.showSignupModal = true;
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  closeSignupModal(): void {
    this.showSignupModal = false;
    document.body.style.overflow = 'auto'; // Restore scrolling
    this.resetSignupForm();
  }

  onFieldBlur(controlName: string): void {
    const control = this.signupForm.get(controlName);
    control?.markAsTouched();
  }

  private passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('passwordHash')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    return password && confirmPassword && password !== confirmPassword
      ? { passwordMismatch: true }
      : null;
  }

  private dateOfBirthValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const dob = new Date(value);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();

    const hasBirthdayPassed = monthDiff > 0 || (monthDiff === 0 && dayDiff >= 0);
    const accurateAge = hasBirthdayPassed ? age : age - 1;

    if (dob > today) {
      return { futureDate: true };
    }

    if (accurateAge < 13) {
      return { tooYoung: true };
    }

    if (accurateAge > 120) {
      return { invalidAge: true };
    }

    return null;
  }

  onSignupSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.showAlert('error', 'Please fix all validation errors before submitting.');
      return;
    }

    this.isSubmitting = true;
    const { confirmPassword, ...signupValue } = this.signupForm.value;
    const payload = {
      userId: 0,
      ...signupValue,
      createdAt: new Date().toISOString(),
      roleId: Number(signupValue.roleId),
      organisationId: '',
      passkey: ''
    };

    this.usersService.createUser(payload).pipe(
      finalize(() => {
        this.isSubmitting = false;
      })
    ).subscribe({
      next: () => {
        this.showAlert('success', 'Account created successfully! You can now log in.');
        setTimeout(() => this.closeSignupModal(), 2000);
      },
      error: (error) => {
        const msg = error.error?.message || 'Failed to create account';
        this.showAlert('error', msg);
      }
    });
  }

  showAlert(type: 'success' | 'error', message: string): void {
    this.alertMessage = message;
    if (type === 'success') {
      this.showSuccessAlert = true;
      setTimeout(() => this.showSuccessAlert = false, 5000);
    } else {
      this.showErrorAlert = true;
      setTimeout(() => this.showErrorAlert = false, 5000);
    }
  }

  resetSignupForm(): void {
    this.signupForm.reset({ isActive: true, roleId: '' });
    this.showSuccessAlert = false;
    this.showErrorAlert = false;
    this.alertMessage = '';
    this.showPassword = false;
    this.showConfirmPassword = false;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }
}