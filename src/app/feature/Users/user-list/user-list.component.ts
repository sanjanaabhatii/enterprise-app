import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { UsersService } from '../../../core/services/users.service';
import { User } from '../../../modal/types';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
   searchTerm: string = '';
  selectedRole: string = 'all';
  selectedOrg: string = 'all';
  loading: boolean = true;
  
  // Computed stats
  totalUsers: number = 0;
  adminCount: number = 0;
  organizations: string[] = [];
  roles: string[] = [];

  // Fallback users if API fails
private fallbackUsers: User[] = [
  {
    id: "37406",
    firstName: "Craig",
    lastName: "Grey",
    email: "craig@enterprise.co.nz",
    role: "Admin User",
    dateJoined: "2025-09-29T13:21:25+00:00",
    organization: "Enterprise - Trial"
  },
  {
    id: "37540",
    firstName: "James",
    lastName: "Moore",
    email: "james@enterprise.co.nz",
    role: "Admin User",
    dateJoined: "2025-10-10T01:34:11+00:00",
    organization: "Enterprise - Trial"
  },
  {
    id: "37892",
    firstName: "",
    lastName: "",
    email: "rahul@aivy.co.nz",
    role: "Admin User",
    dateJoined: "2025-11-10T04:32:17+00:00",
    organization: "Developer Test"
  }
];


  constructor(private usersService: UsersService) {}  

  ngOnInit(): void {
    this.loadUsers();
  }

  /* --------------------------------------------
   * LOAD USERS (NOW USING SERVICE)
   * -------------------------------------------- */
 loadUsers(): void {
  this.loading = true;

  this.usersService.getUsers().subscribe({
    next: (data: any) => {
      if (!data || data.length === 0) {
        console.warn("API returned empty data. Using fallback users.");
        this.users = this.fallbackUsers;
      } else {
        this.users = data;
      }

      this.filteredUsers = this.users;
      this.calculateStats();
      this.loading = false;
    },
    error: (error) => {
      console.error("Error loading users:", error);

      // Use fallback if API fails
      this.users = this.fallbackUsers;
      this.filteredUsers = this.users;
      this.calculateStats();

      this.loading = false;
    }
  });
}


  /* --------------------------------------------
   * CALCULATE STATS
   * -------------------------------------------- */
  calculateStats(): void {
    this.totalUsers = this.users.length;
    this.adminCount = this.users.filter(u => u.role === 'Admin User').length;

    this.organizations = ['all', ...new Set(this.users.map(u => u.organization).filter(o => o))];
    this.roles = ['all', ...new Set(this.users.map(u => u.role).filter(r => r))];
  }

  /* --------------------------------------------
   * FILTER METHODS
   * -------------------------------------------- */
  onSearchChange(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value.toLowerCase();
    this.applyFilters();
  }

  onRoleChange(event: Event): void {
    this.selectedRole = (event.target as HTMLSelectElement).value;
    this.applyFilters();
  }

  onOrgChange(event: Event): void {
    this.selectedOrg = (event.target as HTMLSelectElement).value;
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch =
        !this.searchTerm ||
        user.firstName?.toLowerCase().includes(this.searchTerm) ||
        user.lastName?.toLowerCase().includes(this.searchTerm) ||
        user.email?.toLowerCase().includes(this.searchTerm);

      const matchesRole = this.selectedRole === 'all' || user.role === this.selectedRole;
      const matchesOrg = this.selectedOrg === 'all' || user.organization === this.selectedOrg;

      return matchesSearch && matchesRole && matchesOrg;
    });
  }

  /* --------------------------------------------
   * UI HELPERS
   * -------------------------------------------- */
  getUserInitials(user: User): string {
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || user.email?.charAt(0).toUpperCase() || '?';
  }

  getFullName(user: User): string {
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return fullName || user.email || 'Unknown User';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getTimeSinceJoined(dateString: string): string {
    const joined = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - joined.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 30) return `${diffDays} days ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  }

  getRoleBadgeClass(role: string): string {
    return role === 'Admin User' ? 'role-admin' : 'role-user';
  }

  refreshUsers(): void {
    this.loadUsers();
  }
}
