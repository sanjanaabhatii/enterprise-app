import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../../core/services/users.service';
import Swal from 'sweetalert2';
import { SimCardDetailsSimData, TableColumn, NotificationData } from '../../../modal/types';

@Component({
  selector: 'app-sim-card-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sim-card-details.component.html',
  styleUrl: './sim-card-details.component.scss'
})
export class SimCardDetailsComponent implements OnInit {
  simData: SimCardDetailsSimData[] = [];
  filteredData: SimCardDetailsSimData[] = [];
  paginatedData: SimCardDetailsSimData[] = [];
  searchQuery: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  
  columns: TableColumn[] = [
    { key: 'iccid', label: 'ICCID', visible: true },
    { key: 'label', label: 'Label', visible: true },
    { key: 'primaryMsisdn', label: 'MSISDN', visible: true },
    { key: 'servicePackId', label: 'Rate Plan', visible: true },
    { key: 'subscriptionStatus', label: 'SIM Status', visible: true },
    { key: 'dataUsage', label: 'Data Usage', visible: true },
    { key: 'network', label: 'Network', visible: true },
    { key: 'imei', label: 'Device', visible: true },
    { key: 'actions', label: 'Actions', visible: true }
  ];
  
  showColumnSelector: boolean = false;
  isLoading: boolean = true;

  showStatusModal: boolean = false;
  showNotificationModal: boolean = false;
  selectedIccid: string = '';
  notificationData: NotificationData[] = [];
  filteredNotifications: NotificationData[] = [];
  isLoadingNotifications: boolean = false;
  
  showSimStatusSelect: boolean = false;
  showSimStatusConfirm: boolean = false;
  selectedSimStatus: string = '';
  
  showDataStatusSelect: boolean = false;
  showDataStatusConfirm: boolean = false;
  selectedDataStatus: string = '';

  Math = Math;
  
  constructor(private usersService: UsersService) {}  

  ngOnInit() {
    this.loadSimData();
  }

  loadSimData() {
    this.isLoading = true;
    this.usersService.getSims().subscribe({
      next: (data: any) => {
        this.simData = data;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load SIM data, using fallback', error);
        this.applyFilters();
        this.isLoading = false;
      }
    });
  }

  applyFilters() {
    let filtered = [...this.simData];
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(sim => 
        sim.iccid.toLowerCase().includes(query) ||
        sim.label.toLowerCase().includes(query) ||
        sim.primaryMsisdn.toLowerCase().includes(query) ||
        sim.subscription.servicePackId.toLowerCase().includes(query) ||
        sim.subscription.subscriptionStatus.toLowerCase().includes(query) ||
        (sim.imei && sim.imei.toLowerCase().includes(query))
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

  getCellValue(sim: SimCardDetailsSimData, columnKey: string): string {
    switch(columnKey) {
      case 'iccid': return sim.iccid;
      case 'label': return sim.label;
      case 'primaryMsisdn': return sim.primaryMsisdn;
      case 'servicePackId': return sim.subscription.servicePackId;
      case 'subscriptionStatus': return sim.subscription.subscriptionStatus;
      case 'dataUsage': return 'N/A'; 
      case 'network': return 'N/A'; 
      case 'imei': return sim.imei || 'N/A';
      default: return '';
    }
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace(/[-\s]/g, '');
  }

  exportToCSV() {
    const visibleCols = this.getVisibleColumns();
    const headers = visibleCols.map(col => col.label).join(',');
    
    const rows = this.filteredData.map(sim => 
      visibleCols.map(col => {
        const value = this.getCellValue(sim, col.key);
        return `"${value.replace(/"/g, '""')}"`;
      }).join(',')
    );

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sim-details-${new Date().toISOString().split('T')[0]}.csv`;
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

  onIccidClick(iccid: string) {
    this.selectedIccid = iccid;
    this.showStatusModal = true;
  }

  closeStatusModal() {
    this.showStatusModal = false;
    this.selectedIccid = '';
  }

  changeSimStatus() {
    this.showStatusModal = false; 
    this.showSimStatusSelect = true; 
    this.selectedSimStatus = '';
  }

  closeSimStatusSelect() {
    this.showSimStatusSelect = false;
    this.selectedSimStatus = '';
    this.showStatusModal = true; 
  }

  confirmSimStatusSelection() {
    if (!this.selectedSimStatus) {
      return;
    }
    this.showSimStatusSelect = false;
    this.showSimStatusConfirm = true; 
  }

  closeSimConfirm() {
    this.showSimStatusConfirm = false;
    this.showSimStatusSelect = true; 
  }

  closeAllModals() {
  this.showStatusModal = false;

  this.showSimStatusSelect = false;
  this.showSimStatusConfirm = false;

  this.showDataStatusSelect = false;
  this.showDataStatusConfirm = false;

  this.showNotificationModal = false;

  this.selectedIccid = '';
}


  executeSimStatusChange() {
    const payload = {
      iccid: [this.selectedIccid],
      status: this.selectedSimStatus
    };
     this.usersService.postSimStatus(payload).subscribe({
    next: (response) => {
      this.closeAllModals();  
      
      Swal.fire({
        icon: 'success',
        title: 'SIM Status Updated',
        text: 'SIM status changed successfully.',
        confirmButtonColor: '#f28500'
      }).then(() => {
        this.loadSimData();  
      });
    },
    error: (error) => {
      this.closeAllModals();

      Swal.fire({
        icon: 'error',
        title: 'Failed!',
        text: 'Failed to change SIM status.',
        confirmButtonColor: '#f28500'
      });
    }
  });
  }

  changeDataStatus() {
    this.showStatusModal = false; 
    this.showDataStatusSelect = true; 
    this.selectedDataStatus = ''; 
  }

  closeDataStatusSelect() {
    this.showDataStatusSelect = false;
    this.selectedDataStatus = '';
    this.showStatusModal = true; 
  }

  confirmDataStatusSelection() {
    if (!this.selectedDataStatus) {
      return;
    }
    this.showDataStatusSelect = false; 
    this.showDataStatusConfirm = true; 
  }

  closeDataConfirm() {
    this.showDataStatusConfirm = false;
    this.showDataStatusSelect = true; 
  }



  executeDataStatusChange() {
    const payload = {
      iccid: [this.selectedIccid],
      status: this.selectedDataStatus
    };

    this.usersService.postDataStatus(payload).subscribe({
    next: (response) => {
      this.closeAllModals(); 

      Swal.fire({
        icon: 'success',
        title: 'Data Status Updated',
        text: 'Data status changed successfully.',
        confirmButtonColor: '#f28500'
      }).then(() => {
        this.loadSimData(); 
      });
    },
    error: (error) => {
      this.closeAllModals();

      Swal.fire({
        icon: 'error',
        title: 'Failed!',
        text: 'Failed to change Data status.',
        confirmButtonColor: '#f28500'
      });
    }
  });
  }

  openNotificationModal(iccid: string) {
    this.selectedIccid = iccid;
    this.showNotificationModal = true;
    this.loadNotifications();
  }

  closeNotificationModal() {
    this.showNotificationModal = false;
    this.selectedIccid = '';
    this.notificationData = [];
    this.filteredNotifications = [];
  }

  loadNotifications() {
    this.isLoadingNotifications = true;
    this.usersService.getNotifications().subscribe({
      next: (response: any) => {
        const data = response as NotificationData[];
        this.notificationData = data;
        this.filteredNotifications = data.filter(
          notification => notification.source === this.selectedIccid
        );
        this.isLoadingNotifications = false;
      },
      error: () => { 
        this.isLoadingNotifications = false; 
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }
}