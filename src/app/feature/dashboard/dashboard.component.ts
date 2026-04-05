import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { UsersService } from '../../core/services/users.service';
import { ReportsService } from '../../core/services/reports.service';
import { Connection, DashboardOrganization, DashboardSimData, DashboardStats, ReportData } from '../../modal/types';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  customerName: string = 'Enterprise';
  selectedOrganization: DashboardOrganization | null = null;
  organizations: DashboardOrganization[] = [];
  
  // Real-time data from reports
  dashboardStats: DashboardStats | null = null;
  recentActivities: ReportData[] = [];
  lastUpdated: Date | null = null;
  
  private subscriptions: Subscription[] = [];
  private allSimsData: DashboardSimData[] = [];

  constructor(
    private reportDataService: ReportsService,
    private usersService: UsersService
  ) {}

  ngOnInit() {
    // Load initial SIM data
    this.loadSimsData();
    
    // Subscribe to real-time report updates
    const statsSubscription = this.reportDataService.dashboardStats$.subscribe(
      (stats) => {
        console.log('statsstats',stats)
        this.dashboardStats = stats;
        this.recentActivities = stats.recentActivities;
        this.lastUpdated = stats.lastUpdated;
        
        // Update organization with real-time data
        if (this.selectedOrganization) {
          this.updateOrganizationStats();
        }
      }
    );
    
    this.subscriptions.push(statsSubscription);
    
    // Initialize with sample organization
    this.initializeOrganizations();
  }

  ngOnDestroy() {
    // Clean up subscriptions
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadSimsData() {
    this.usersService.getSims().subscribe({
      next: (data: any) => {
        this.allSimsData = data;
        this.updateOrganizationFromSimData(data);
      },
      error: (error) => {
        console.error('Error loading SIMs:', error);
      }
    });
  }

  updateOrganizationFromSimData(simData: DashboardSimData[]) {
    if (!this.selectedOrganization) return;

    const statusCounts = {
      ACTIVE: 0,
      PROVISIONED: 0,
      INACTIVE: 0,
      total: simData.length
    };

    const connections: Connection[] = [];

    simData.forEach((sim) => {
      const status = sim.subscription.subscriptionStatus.toUpperCase();
      
      if (status === 'ACTIVE') statusCounts.ACTIVE++;
      else if (status === 'PROVISIONED') statusCounts.PROVISIONED++;
      else statusCounts.INACTIVE++;

      connections.push({
        id: sim.iccid,
        name: sim.label || sim.iccid,
        product: 'IoT SIM Card',
        status: status as any,
        lastActivity: 'N/A',
        dataUsage: '0 MB',
        totalData: '5 GB'
      });
    });

    this.selectedOrganization.totalSims = statusCounts.total;
    this.selectedOrganization.activeSims = statusCounts.ACTIVE;
    this.selectedOrganization.connections = connections;
  }

  initializeOrganizations() {
    this.organizations = [
      {
        id: '1',
        name: 'Enterprise',
        simCompany: 'Truphone',
        activeSims: 0,
        totalSims: 0,
        alerts: 0,
        billingCycle: 'Monthly',
        nextBillingDate: '2026-01-01',
        connections: []
      }
    ];

    this.selectedOrganization = this.organizations[0];
  }

  updateOrganizationStats() {
    if (!this.selectedOrganization || !this.dashboardStats) return;

    // Update organization with report stats
    this.selectedOrganization.activeSims = this.dashboardStats.activeSims;
    this.selectedOrganization.totalSims = this.dashboardStats.totalSims;
    
    // Calculate alerts based on warnings
    const warnings = this.recentActivities.filter(
      activity => activity.newState.toUpperCase() === 'WARNING' || 
                  activity.newState.toUpperCase() === 'INACTIVE'
    );
    this.selectedOrganization.alerts = warnings.length;

    // Update connections with real-time activity
    this.updateConnectionsFromReportData();
  }

  updateConnectionsFromReportData() {
    if (!this.selectedOrganization || !this.recentActivities.length) return;

    // Group activities by source (ICCID)
    const activityMap = new Map<string, ReportData>();
    
    this.recentActivities.forEach(activity => {
      if (!activityMap.has(activity.source)) {
        activityMap.set(activity.source, activity);
      }
    });

    // Update existing connections or add new ones
    activityMap.forEach((activity, iccid) => {
      const existingConnection = this.selectedOrganization!.connections.find(
        conn => conn.id === iccid
      );

      if (existingConnection) {
        // Update existing connection
        existingConnection.status = this.mapStateToStatus(activity.newState);
        existingConnection.lastActivity = this.getTimeAgo(activity.date);
      } else {
        // Add new connection from report
        this.selectedOrganization!.connections.push({
          id: iccid,
          name: iccid,
          product: activity.description || 'SIM Card',
          status: this.mapStateToStatus(activity.newState),
          lastActivity: this.getTimeAgo(activity.date),
          dataUsage: '0 MB',
          totalData: '5 GB'
        });
      }
    });
  }

  mapStateToStatus(state: string): 'ACTIVE' | 'WARNING' | 'INACTIVE' | 'PROVISIONED' {
    const upperState = state.toUpperCase();
    
    if (upperState === 'ACTIVE') return 'ACTIVE';
    if (upperState === 'PROVISIONED') return 'PROVISIONED';
    if (upperState === 'INACTIVE') return 'INACTIVE';
    if (upperState === 'WARNING') return 'WARNING';
    
    return 'INACTIVE';
  }

  getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  }

  onOrganizationChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const orgId = select.value;
    this.selectedOrganization = this.organizations.find(org => org.id === orgId) || null;
    
    if (this.selectedOrganization) {
      this.updateOrganizationStats();
    }
  }

  getStatusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }

  getUsagePercentage(used: string, total: string): number {
    const usedNum = parseFloat(used);
    const totalNum = parseFloat(total);
    return (usedNum / totalNum) * 100;
  }

  getActivityIconClass(state: string): string {
    const upperState = state.toUpperCase();
    if (upperState === 'ACTIVE') return 'icon-active';
    if (upperState === 'INACTIVE') return 'icon-inactive';
    if (upperState === 'PROVISIONED') return 'icon-provisioned';
    if (upperState === 'WARNING') return 'icon-warning';
    return 'icon-inactive';
  }

  getPercentage(value: number, total: number): number {
    if (total === 0) return 0;
    return (value / total) * 100;
  }
}