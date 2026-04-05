import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { LoginService } from '../../../core/services/login.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent implements OnInit {
  resetPasswordForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  showError: boolean = false;
  showSuccess: boolean = false;
  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  emailFromRoute: string = '';
  
  // Password strength indicators
  passwordStrength: number = 0;
  hasMinLength: boolean = false;
  hasUpperCase: boolean = false;
  hasLowerCase: boolean = false;
  hasNumber: boolean = false;
  hasSpecialChar: boolean = false;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private route: ActivatedRoute,
    private loginService: LoginService
  ) {
    this.resetPasswordForm = this.fb.group({
      email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      resetCode: ['', [Validators.required]],
      password: ['', [
        Validators.required, 
        Validators.minLength(8),
        this.passwordPatternValidator()
      ]],
      confirmPassword: ['', [Validators.required]]
    }, { 
      validators: this.passwordMatchValidator 
    });
  }

ngOnInit(): void {
  this.route.queryParams.subscribe(params => {
    this.emailFromRoute = params['email'] || '';
    
    if (this.emailFromRoute) {
      this.resetPasswordForm.patchValue({
        email: this.emailFromRoute
      });
    } else {
      this.showError = true;
      this.errorMessage = 'Invalid access. Please request a password reset from the forgot password page.';
      
      // Redirect to forgot password page after 3 seconds
      setTimeout(() => {
        this.router.navigate(['/forgot-password']);
      }, 3000);
    }
  });

  this.password.valueChanges.subscribe(value => {
    this.updatePasswordStrength(value);
  });
}

  get email() {
    return this.resetPasswordForm.get('email')!;
  }

  get resetCode() {
    return this.resetPasswordForm.get('resetCode')!;
  }

  get password() {
    return this.resetPasswordForm.get('password')!;
  }

  get confirmPassword() {
    return this.resetPasswordForm.get('confirmPassword')!;
  }

  passwordPatternValidator() {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const hasUpperCase = /[A-Z]/.test(control.value);
      const hasLowerCase = /[a-z]/.test(control.value);
      const hasNumber = /[0-9]/.test(control.value);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(control.value);

      const valid = hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
      
      return valid ? null : { pattern: true };
    };
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  updatePasswordStrength(password: string): void {
    if (!password) {
      this.passwordStrength = 0;
      this.resetPasswordChecks();
      return;
    }

    this.hasMinLength = password.length >= 8;
    this.hasUpperCase = /[A-Z]/.test(password);
    this.hasLowerCase = /[a-z]/.test(password);
    this.hasNumber = /[0-9]/.test(password);
    this.hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    // Calculate strength (1-4)
    let strength = 0;
    if (this.hasMinLength) strength++;
    if (this.hasUpperCase && this.hasLowerCase) strength++;
    if (this.hasNumber) strength++;
    if (this.hasSpecialChar) strength++;

    this.passwordStrength = strength;
  }

  resetPasswordChecks(): void {
    this.hasMinLength = false;
    this.hasUpperCase = false;
    this.hasLowerCase = false;
    this.hasNumber = false;
    this.hasSpecialChar = false;
  }

  getStrengthText(): string {
    switch (this.passwordStrength) {
      case 1: return 'Weak';
      case 2: return 'Medium';
      case 3: return 'Strong';
      case 4: return 'Very Strong';
      default: return '';
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    if (!this.emailFromRoute) {
      this.showError = true;
      this.errorMessage = 'Invalid email. Please request a new password reset link.';
      return;
    }

    if (this.resetPasswordForm.valid) {
      this.isLoading = true;
      this.showError = false;
      this.showSuccess = false;

      const payload = {
        email: this.emailFromRoute,
        resetCode: this.resetCode.value,
        newPassword: this.password.value
      };

      this.loginService.changePassword(payload).subscribe({
        next: (response) => {
          console.log('response', response);
          this.isLoading = false;
          this.showSuccess = true;
          this.successMessage = response ;
          
          // Redirect to login after success
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.showError = true;
          this.errorMessage = error.error?.message || 'Failed to reset password. Please try again or request a new reset link.';
        }
      });
      
    } else {
      this.markFormGroupTouched(this.resetPasswordForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}
