import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UsersService } from '../../core/services/users.service';
import { ReportsService } from '../../core/services/reports.service';
import { ReportForm, IccidOption, ReportsSimData } from '../../modal/types';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit {
  formData: ReportForm = {
    report_type: '',
    iccids: [],
    all_sim_cards: false,
    granularity: '',
    period: '',
    output_format: ''
  };

  isSubmitting: boolean = false;
  isLoadingSims: boolean = false;
  
  errors: any = {
    report_type: '',
    iccids: '',
    granularity: '',
    period: '',
    output_format: ''
  };

  touched: any = {
    report_type: false,
    iccids: false,
    granularity: false,
    period: false,
    output_format: false
  };

  showSuccessAlert: boolean = false;
  showErrorAlert: boolean = false;
  alertMessage: string = '';

  reportTypeOptions = [
    { value: 'INVENTORY', label: 'Inventory Report' },
    { value: 'LOCATION', label: 'Location Report' },
    { value: 'DATA_USAGE', label: 'Data Usage Report' },
    { value: 'SMS_USAGE', label: 'SMS Usage Report' },
    { value: 'EVENT_RULES', label: 'Event Rules Report' },
    { value: 'USAGE_RULES', label: 'Usage Rules Report' },
    { value: 'NOTIFICATIONS', label: 'Notifications Report' }
  ];

  granularityOptions = [
    { value: 'Month', label: 'Monthly' },
    { value: 'Cycle', label: 'By Cycle' },
    { value: 'Day', label: 'Daily' },
    { value: 'Hour', label: 'Hourly' }
  ];

  periodOptions = [
    { value: 'PAST_7_DAYS', label: 'Past 7 Days' },
    { value: 'PAST_30_DAYS', label: 'Past 30 Days' },
    { value: 'PAST_90_DAYS', label: 'Past 90 Days' },
    { value: 'CURRENT_MONTH', label: 'Current Month' },
    { value: 'LAST_MONTH', label: 'Last Month' },
    { value: 'CURRENT_YEAR', label: 'Current Year' }
  ];

  outputFormatOptions = [
    { value: 'CSV', label: 'CSV (Comma Separated Values)' },
    { value: 'JSON', label: 'JSON (JavaScript Object Notation)' }
  ];

  iccidOptions: IccidOption[] = [];
  simData: ReportsSimData[] = [];
  showIccidDropdown: boolean = false;
  iccidSearchTerm: string = '';

  constructor(
    private router: Router,
    private http: HttpClient,
    private usersService: UsersService,
    private reportDataService: ReportsService
  ) {}

  ngOnInit() {
    this.loadSims();
  }

  loadSims() {
    this.isLoadingSims = true;
    this.usersService.getSims().subscribe({
      next: (data: any) => {
        this.simData = data;
        this.iccidOptions = data.map((sim: ReportsSimData) => ({
          id: sim.iccid,
          label: `${sim.iccid} - ${sim.label}`
        }));
        this.isLoadingSims = false;
      },
      error: (error) => {
        console.error('Error loading SIMs:', error);
        this.showAlert('error', 'Failed to load SIM cards');
        this.isLoadingSims = false;
      }
    });
  }

  get filteredIccids(): IccidOption[] {
    if (!this.iccidSearchTerm) {
      return this.iccidOptions;
    }
    return this.iccidOptions.filter(option => 
      option.label.toLowerCase().includes(this.iccidSearchTerm.toLowerCase()) ||
      option.id.toLowerCase().includes(this.iccidSearchTerm.toLowerCase())
    );
  }

  get selectedIccidCount(): number {
    return this.formData.iccids.length;
  }

  get displayIccidText(): string {
    if (this.isLoadingSims) {
      return 'Loading SIM Cards...';
    }
    if (this.formData.all_sim_cards) {
      return 'All SIM Cards Selected';
    }
    if (this.formData.iccids.length === 0) {
      return 'Select ICCIDs';
    }
    if (this.formData.iccids.length === 1) {
      return `1 ICCID selected`;
    }
    return `${this.formData.iccids.length} ICCIDs selected`;
  }

  toggleIccidDropdown() {
    if (!this.isSubmitting && !this.isLoadingSims) {
      this.showIccidDropdown = !this.showIccidDropdown;
    }
  }

  toggleAllSimCards() {
    this.formData.all_sim_cards = !this.formData.all_sim_cards;
    if (this.formData.all_sim_cards) {
      this.formData.iccids = [];
    }
    if (this.touched.iccids) {
      this.validateField('iccids');
    }
  }

  toggleIccidSelection(iccid: string) {
    const index = this.formData.iccids.indexOf(iccid);
    if (index > -1) {
      this.formData.iccids.splice(index, 1);
    } else {
      this.formData.iccids.push(iccid);
      this.formData.all_sim_cards = false;
    }
    if (this.touched.iccids) {
      this.validateField('iccids');
    }
  }

  isIccidSelected(iccid: string): boolean {
    return this.formData.iccids.includes(iccid);
  }

  onFieldBlur(field: string) {
    this.touched[field] = true;
    this.validateField(field);
  }

  validateField(field: string) {
    switch(field) {
      case 'report_type':
        if (!this.formData.report_type) {
          this.errors.report_type = 'Report type is required';
        } else {
          this.errors.report_type = '';
        }
        break;

      case 'iccids':
        if (!this.formData.all_sim_cards && this.formData.iccids.length === 0) {
          this.errors.iccids = 'Please select at least one ICCID or choose "All SIM Cards"';
        } else {
          this.errors.iccids = '';
        }
        break;

      case 'granularity':
        if (!this.formData.granularity) {
          this.errors.granularity = 'Granularity is required';
        } else {
          this.errors.granularity = '';
        }
        break;

      case 'period':
        if (!this.formData.period) {
          this.errors.period = 'Period is required';
        } else {
          this.errors.period = '';
        }
        break;

      case 'output_format':
        if (!this.formData.output_format) {
          this.errors.output_format = 'Output format is required';
        } else {
          this.errors.output_format = '';
        }
        break;
    }
  }

  validateForm(): boolean {
    Object.keys(this.touched).forEach(key => {
      this.touched[key] = true;
    });

    Object.keys(this.formData).forEach(key => {
      if (key !== 'all_sim_cards' && key !== 'iccids') {
        this.validateField(key);
      }
    });
    this.validateField('iccids');

    return !Object.values(this.errors).some(error => error !== '');
  }

  hasError(field: string): boolean {
    return this.touched[field] && this.errors[field] !== '';
  }

  onSubmit() {
    if (!this.validateForm()) {
      this.showAlert('error', 'Please fix all validation errors before submitting');
      return;
    }

    this.isSubmitting = true;

    const payload: any = {
      report_type: this.formData.report_type,
      all_sim_cards: this.formData.all_sim_cards,
      granularity: this.formData.granularity,
      period: this.formData.period,
      output_format: this.formData.output_format
    };

    if (!this.formData.all_sim_cards && this.formData.iccids.length > 0) {
      payload.iccids = this.formData.iccids;
    }

    console.log('Report Payload:', payload);

    this.usersService.generateReport(payload).subscribe({
      next: (response: any) => {
        console.log('responseReports', response);
        this.isSubmitting = false;
        
        // **KEY CHANGE: Pass data to ReportsService before downloading**
        this.reportDataService.updateReportData(response, payload.output_format);
        
        // Download the report
        this.downloadReport(response, payload.output_format, payload.report_type);
        
        this.showAlert('success', 'Report generated and data sent to dashboard!');
        setTimeout(() => this.resetForm(), 2000);
      },
      error: (error: any) => {
        this.isSubmitting = false;
        const msg = error.error?.message || 'Failed to generate report';
        this.showAlert('error', msg);
      }
    });
  }

  downloadReport(data: any, format: string, reportType: string) {
    let blob: Blob;
    let fileName: string;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

    if (format === 'CSV') {
      const csvData = typeof data === 'string' ? data : JSON.stringify(data);
      blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      fileName = `${reportType}_${timestamp}.csv`;
    } else if (format === 'JSON') {
      const jsonData = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      blob = new Blob([jsonData], { type: 'application/json;charset=utf-8;' });
      fileName = `${reportType}_${timestamp}.json`;
    } else {
      console.error('Unsupported format:', format);
      return;
    }

    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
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
      report_type: '',
      iccids: [],
      all_sim_cards: false,
      granularity: '',
      period: '',
      output_format: ''
    };
    
    Object.keys(this.touched).forEach(key => {
      this.touched[key] = false;
    });
    Object.keys(this.errors).forEach(key => {
      this.errors[key] = '';
    });
    
    this.showIccidDropdown = false;
    this.iccidSearchTerm = '';
  }

  cancel() {
    this.resetForm();
  }
}