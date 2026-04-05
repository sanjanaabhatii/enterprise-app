import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../../core/services/users.service';
import { OrganizationDetailsOrganization, TableColumn } from '../../../modal/types';

@Component({
  selector: 'app-organization-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './organization-details.component.html',
  styleUrl: './organization-details.component.scss'
})
export class OrganizationDetailsComponent implements OnInit {
  organizations: OrganizationDetailsOrganization[] = [];
  filteredData: OrganizationDetailsOrganization[] = [];
  paginatedData: OrganizationDetailsOrganization[] = [];
  searchQuery: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  
  columns: TableColumn[] = [
    { key: 'email', label: 'Username/Email', visible: true },
    { key: 'name', label: 'Name', visible: true },
    { key: 'company_description', label: 'Organisation', visible: true },
    { key: 'role', label: 'Role', visible: true },
    { key: 'actions', label: 'Actions', visible: true }
  ];
  
  showColumnSelector: boolean = false;
  isLoading: boolean = true;
  
  showEditModal: boolean = false;
  showDeleteModal: boolean = false;
  selectedOrg: OrganizationDetailsOrganization | null = null;
  editForm: Partial<OrganizationDetailsOrganization> = {};

  Math = Math;
  
  constructor(private usersService: UsersService) {}  

  ngOnInit() {
    this.loadOrganizations();
  }

  loadOrganizations() {
    this.isLoading = true;
    this.usersService.getListOrganisation().subscribe({
      next: (data: any) => {
        this.organizations = data;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load organizations', error);
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    let filtered = [...this.organizations];
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(org => 
        org.email.toLowerCase().includes(query) ||
        org.name.toLowerCase().includes(query) ||
        org.company_description.toLowerCase().includes(query) ||
        (org.role && org.role.toLowerCase().includes(query))
      );
    }

    this.filteredData = filtered;
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedData = this.filteredData.slice(startIndex, endIndex);
  }

  onSearch() {
    this.applyFilters();
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  onPageSizeChange() {
    this.applyFilters();
  }

  toggleColumnSelector() {
    this.showColumnSelector = !this.showColumnSelector;
  }

  toggleColumn(column: TableColumn) {
    column.visible = !column.visible;
  }

  getVisibleColumns(): TableColumn[] {
    return this.columns.filter(col => col.visible);
  }

  getCellValue(org: OrganizationDetailsOrganization, columnKey: string): string {
    switch(columnKey) {
      case 'email': return org.email;
      case 'name': return org.name;
      case 'company_description': return org.company_description;
      case 'role': return org.role || 'N/A';
      default: return '';
    }
  }

  openEditModal(org: OrganizationDetailsOrganization) {
    this.selectedOrg = org;
    this.editForm = { ...org };
    this.showEditModal = true;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedOrg = null;
    this.editForm = {};
  }

 saveEdit() {
  if (this.selectedOrg && this.editForm) {
    this.usersService.updateSubOrganization(this.selectedOrg.id, this.editForm)
      .subscribe({
        next: () => {
          this.loadOrganizations();
          this.closeEditModal();
        },
        error: (error) => console.error('Update failed', error)
      });
  }
}


  openDeleteModal(org: OrganizationDetailsOrganization) {
    this.selectedOrg = org;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedOrg = null;
  }

confirmDelete() {
  if (this.selectedOrg) {
    this.usersService.deleteSubOrganization(this.selectedOrg.id)
      .subscribe({
        next: () => {
          this.loadOrganizations();   
          this.closeDeleteModal();   
        },
        error: (error) => console.error('Delete failed', error)
      });
  }
}


  exportToCSV() {
    const visibleCols = this.getVisibleColumns().filter(col => col.key !== 'actions');
    const headers = visibleCols.map(col => col.label).join(',');
    
    const rows = this.filteredData.map(org => 
      visibleCols.map(col => {
        const value = this.getCellValue(org, col.key);
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `organizations-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  getPaginationRange(): number[] {
    const range = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);
    
    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    return range;
  }
}
