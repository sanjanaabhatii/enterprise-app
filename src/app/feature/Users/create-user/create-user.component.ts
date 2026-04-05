import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsersService } from '../../../core/services/users.service';
import { UserForm, Role } from '../../../modal/types';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './create-user.component.html',
  styleUrl: './create-user.component.scss'
})
export class CreateUserComponent implements OnInit {
  formData: UserForm = {
    firstName: '',
    lastName: '',
    email: '',
    passwordHash: '',
    phoneNumber: '',
    dateOfBirth: '',
    isActive: true,
    roleId: ''
  };

  confirmPassword: string = '';
  isSubmitting: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  maxDate: string = '';
  
  errors: any = {
    firstName: '',
    lastName: '',
    email: '',
    passwordHash: '',
    confirmPassword: '',
    phoneNumber: '',
    dateOfBirth: '',
    roleId: ''
  };

  touched: any = {
    firstName: false,
    lastName: false,
    email: false,
    passwordHash: false,
    confirmPassword: false,
    phoneNumber: false,
    dateOfBirth: false,
    roleId: false
  };

  showSuccessAlert: boolean = false;
  showErrorAlert: boolean = false;
  alertMessage: string = '';

  roleOptions: Role[] = [
    { id: '1', name: 'Admin' },
    { id: '2', name: 'Manager' },
    { id: '3', name: 'User' },
    { id: '4', name: 'Developer' },
    { id: '5', name: 'Support' }
  ];

  constructor(
    private router: Router, private usersService: UsersService
  ) {}

  ngOnInit() {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
  }

  onFieldBlur(field: string) {
    this.touched[field] = true;
    this.validateField(field);
  }

  validateField(field: string) {
    switch(field) {
      case 'firstName':
        if (!this.formData.firstName.trim()) {
          this.errors.firstName = 'First name is required';
        } else if (this.formData.firstName.length < 2) {
          this.errors.firstName = 'First name must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(this.formData.firstName)) {
          this.errors.firstName = 'First name can only contain letters';
        } else {
          this.errors.firstName = '';
        }
        break;

      case 'lastName':
        if (!this.formData.lastName.trim()) {
          this.errors.lastName = 'Last name is required';
        } else if (this.formData.lastName.length < 2) {
          this.errors.lastName = 'Last name must be at least 2 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(this.formData.lastName)) {
          this.errors.lastName = 'Last name can only contain letters';
        } else {
          this.errors.lastName = '';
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

      case 'phoneNumber':
        const phoneRegex = /^[\d+\-\s()]+$/;
        if (!this.formData.phoneNumber.trim()) {
          this.errors.phoneNumber = 'Phone number is required';
        } else if (!phoneRegex.test(this.formData.phoneNumber)) {
          this.errors.phoneNumber = 'Please enter a valid phone number';
        } else if (this.formData.phoneNumber.replace(/\D/g, '').length < 10) {
          this.errors.phoneNumber = 'Phone number must be at least 10 digits';
        } else {
          this.errors.phoneNumber = '';
        }
        break;

      case 'dateOfBirth':
        if (!this.formData.dateOfBirth) {
          this.errors.dateOfBirth = 'Date of birth is required';
        } else {
          const dob = new Date(this.formData.dateOfBirth);
          const today = new Date();
          const age = today.getFullYear() - dob.getFullYear();
          
          if (dob > today) {
            this.errors.dateOfBirth = 'Date of birth cannot be in the future';
          } else if (age < 13) {
            this.errors.dateOfBirth = 'User must be at least 13 years old';
          } else if (age > 120) {
            this.errors.dateOfBirth = 'Please enter a valid date of birth';
          } else {
            this.errors.dateOfBirth = '';
          }
        }
        break;

      case 'passwordHash':
        if (!this.formData.passwordHash) {
          this.errors.passwordHash = 'Password is required';
        } else if (this.formData.passwordHash.length < 8) {
          this.errors.passwordHash = 'Password must be at least 8 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(this.formData.passwordHash)) {
          this.errors.passwordHash = 'Password must contain uppercase, lowercase, and number';
        } else {
          this.errors.passwordHash = '';
        }
        if (this.touched.confirmPassword) {
          this.validateField('confirmPassword');
        }
        break;

      case 'confirmPassword':
        if (!this.confirmPassword) {
          this.errors.confirmPassword = 'Please confirm your password';
        } else if (this.confirmPassword !== this.formData.passwordHash) {
          this.errors.confirmPassword = 'Passwords do not match';
        } else {
          this.errors.confirmPassword = '';
        }
        break;

      case 'roleId':
        if (!this.formData.roleId) {
          this.errors.roleId = 'Role is required';
        } else {
          this.errors.roleId = '';
        }
        break;
    }
  }

  validateForm(): boolean {
    Object.keys(this.touched).forEach(key => {
      this.touched[key] = true;
    });

    Object.keys(this.formData).forEach(key => {
      if (key !== 'isActive') {
        this.validateField(key);
      }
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

  const payload = {
    userId: 0,
    firstName: this.formData.firstName,
    lastName: this.formData.lastName,
    email: this.formData.email,
    createdAt: new Date().toISOString(),
    passwordHash: this.formData.passwordHash,
    phoneNumber: this.formData.phoneNumber,
    dateOfBirth: new Date(this.formData.dateOfBirth).toISOString(),
    isActive: this.formData.isActive,
    roleId: Number(this.formData.roleId),
    organisationId: "",
    passkey: ""
  };

  console.log("Payload sent => ", payload);

  this.usersService.createUser(payload).subscribe({
    next: (res) => {
      this.isSubmitting = false;
      this.showAlert('success', 'User created successfully!');
      setTimeout(() => this.resetForm(), 2000);
    },
    error: (error) => {
      this.isSubmitting = false;
      const msg = error.error?.message || 'Failed to create user';
      this.showAlert('error', msg);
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
      firstName: '',
      lastName: '',
      email: '',
      passwordHash: '',
      phoneNumber: '',
      dateOfBirth: '',
      isActive: true,
      roleId: ''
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
    // Optionally navigate away
    // this.router.navigate(['/users']);
  }
}
