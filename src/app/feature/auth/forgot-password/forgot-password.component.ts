import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LoginService } from '../../../core/services/login.service'; 

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  showError: boolean = false;
  showSuccess: boolean = false;
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private loginService: LoginService
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get email() {
    return this.forgotPasswordForm.get('email')!;
  }

  onSubmit(): void {
    if (this.forgotPasswordForm.valid) {
      this.isLoading = true;
      this.showError = false;
      this.showSuccess = false;

      const payload = {
        email: this.forgotPasswordForm.value.email
      };

      this.loginService.forgotPassword(payload).subscribe({
        next: (response) => {
          console.log('response', response);
          this.isLoading = false;
          this.showSuccess = true;
          this.successMessage = 'Password reset link has been sent to your email address.';
          
          // Navigate to change password page with email
          setTimeout(() => {
            this.router.navigate(['/resetPassword'], { 
              queryParams: { 
                email: this.forgotPasswordForm.value.email 
              } 
            });
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.showError = true;
          this.errorMessage = error.error?.message || 'Failed to send reset link. Please try again.';
        }
      });
      
    } else {
      this.markFormGroupTouched(this.forgotPasswordForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}