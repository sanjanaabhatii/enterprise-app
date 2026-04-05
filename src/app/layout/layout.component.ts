import { Component, HostListener, OnInit, OnDestroy, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit, OnDestroy {
  isProfileMenuOpen = false;
  isSidebarOpen = true;
  isMobileView = false;
  Uname = '';
  typename = 'Admin';
  
  dropdownStates: { [key: string]: boolean } = {
    merchant: false,
    merOperations: false,
    merLivePerson: false
  };

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Only run in browser
    if (isPlatformBrowser(this.platformId)) {
      this.checkScreenSize();
      document.addEventListener('click', this.closeProfileMenuOnOutsideClick.bind(this));
      this.loadUserData();
    }
  }

  loadUserData(): void {
    const userName = this.authService.getUserName();
    const userType = this.authService.getUserType();
    
    if (userName) {
      this.Uname = userName;
    }
    if (userType) {
      this.typename = userType;
    }
  }

  ngOnDestroy(): void {
    // Clean up event listener
    if (isPlatformBrowser(this.platformId)) {
      document.removeEventListener('click', this.closeProfileMenuOnOutsideClick.bind(this));
    }
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkScreenSize();
  }

  checkScreenSize(): void {
    // Only access window in browser
    if (isPlatformBrowser(this.platformId)) {
      const width = window.innerWidth;
      this.isMobileView = width < 1024;
      
      if (width >= 1024) {
        this.isSidebarOpen = true;
      } else {
        this.isSidebarOpen = false;
      }
    }
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    if (this.isMobileView) {
      this.isSidebarOpen = false;
    }
  }

  onNavClick(): void {
    if (this.isMobileView) {
      this.isSidebarOpen = false;
    }
  }

  toggleDropdown(dropdownName: string): void {
    this.dropdownStates[dropdownName] = !this.dropdownStates[dropdownName];
  }

  toggleProfileMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  closeProfileMenuOnOutsideClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-dropdown')) {
      this.isProfileMenuOpen = false;
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
