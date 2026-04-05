import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsersService } from '../../../core/services/users.service';
import { OrganizationForm } from '../../../modal/types';

@Component({
  selector: 'app-create-organization',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-organization.component.html',
  styleUrl: './create-organization.component.scss'
})
export class CreateOrganizationComponent implements OnInit {
  formData: OrganizationForm = {
    name: '',
    password: '',
    company_description: '',
    email: '',
    contact_phone: '',
    role: ''
  };

  confirmPassword: string = '';
  isSubmitting: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  
  errors: any = {
    name: '',
    password: '',
    confirmPassword: '',
    company_description: '',
    email: '',
    contact_phone: '',
    role: ''
  };

  touched: any = {
    name: false,
    password: false,
    confirmPassword: false,
    company_description: false,
    email: false,
    contact_phone: false,
    role: false
  };

  showSuccessAlert: boolean = false;
  showErrorAlert: boolean = false;
  alertMessage: string = '';

  roleOptions: string[] = [
    'Admin',
    'Manager',
    'User',
    'Developer',
    'Support'
  ];

  constructor(
    private usersService: UsersService,
    private router: Router
  ) {}

  ngOnInit() {
   
  }

  onFieldBlur(field: string) {
    this.touched[field] = true;
    this.validateField(field);
  }

  validateField(field: string) {
    switch(field) {
      case 'name':
        if (!this.formData.name.trim()) {
          this.errors.name = 'Name is required';
        } else if (this.formData.name.length < 3) {
          this.errors.name = 'Name must be at least 3 characters';
        } else {
          this.errors.name = '';
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this.formData.email.trim()) {
          this.errors.email = 'Email is required';
        } else if (!emailRegex.test(this.formData.email)) {
          this.errors.email = 'Please enter a valid email address';
        } else {
          this.errors.email = '';
        }
        break;

      case 'password':
        if (!this.formData.password) {
          this.errors.password = 'Password is required';
        } else if (this.formData.password.length < 6) {
          this.errors.password = 'Password must be at least 6 characters';
        } else {
          this.errors.password = '';
        }
        if (this.touched.confirmPassword) {
          this.validateField('confirmPassword');
        }
        break;

      case 'confirmPassword':
        if (!this.confirmPassword) {
          this.errors.confirmPassword = 'Please confirm your password';
        } else if (this.confirmPassword !== this.formData.password) {
          this.errors.confirmPassword = 'Passwords do not match';
        } else {
          this.errors.confirmPassword = '';
        }
        break;

      case 'company_description':
        if (!this.formData.company_description.trim()) {
          this.errors.company_description = 'Company description is required';
        } else {
          this.errors.company_description = '';
        }
        break;

      case 'contact_phone':
        const phoneRegex = /^[0-9+\-\s()]+$/;
        if (this.formData.contact_phone && !phoneRegex.test(this.formData.contact_phone)) {
          this.errors.contact_phone = 'Please enter a valid phone number';
        } else {
          this.errors.contact_phone = '';
        }
        break;

      case 'role':
        if (!this.formData.role) {
          this.errors.role = 'Role is required';
        } else {
          this.errors.role = '';
        }
        break;
    }
  }

  validateForm(): boolean {
    Object.keys(this.touched).forEach(key => {
      this.touched[key] = true;
    });

    Object.keys(this.formData).forEach(key => {
      this.validateField(key);
    });
    this.validateField('confirmPassword');

    return !Object.values(this.errors).some(error => error !== '');
  }

  hasError(field: string): boolean {
    return this.touched[field] && this.errors[field] !== '';
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    if (!this.validateForm()) {
      this.showAlert('error', 'Please fix all validation errors before submitting');
      return;
    }

    this.isSubmitting = true;

    this.usersService.createSubOrganization(this.formData).subscribe({
      next: (response) => {
        console.log('response,',response)
        this.isSubmitting = false;
        this.showAlert('success', 'Organization created successfully!');
        
        setTimeout(() => {
          this.resetForm();
        }, 2000);
      },
      error: (error) => {
        this.isSubmitting = false;
        const errorMessage = error.error?.message || 'Failed to create organization. Please try again.';
        this.showAlert('error', errorMessage);
        console.error('Create organization error:', error);
      }
    });
  }

  showAlert(type: 'success' | 'error', message: string) {
    this.alertMessage = message;
    if (type === 'success') {
      this.showSuccessAlert = true;
      setTimeout(() => {
        this.showSuccessAlert = false;
      }, 5000);
    } else {
      this.showErrorAlert = true;
      setTimeout(() => {
        this.showErrorAlert = false;
      }, 5000);
    }
  }

  closeAlert(type: 'success' | 'error') {
    if (type === 'success') {
      this.showSuccessAlert = false;
    } else {
      this.showErrorAlert = false;
    }
  }

  resetForm() {
    this.formData = {
      name: '',
      password: '',
      company_description: '',
      email: '',
      contact_phone: '',
      role: ''
    };
    this.confirmPassword = '';
    
    Object.keys(this.touched).forEach(key => {
      this.touched[key] = false;
    });
    Object.keys(this.errors).forEach(key => {
      this.errors[key] = '';
    });
  }

  cancel() {
    this.resetForm();
  }
}