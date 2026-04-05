import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ReportData, DashboardStats } from '../../modal/types';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  private reportDataSubject = new BehaviorSubject<ReportData[]>([]);
  private dashboardStatsSubject = new BehaviorSubject<DashboardStats>({
    totalSims: 0,
    activeSims: 0,
    inactiveSims: 0,
    provisionedSims: 0,
    lastUpdated: new Date(),
    recentActivities: []
  });

  reportData$ = this.reportDataSubject.asObservable();
  dashboardStats$ = this.dashboardStatsSubject.asObservable();

  constructor() {
    // Initialize with mock data
    this.initializeMockData();
  }

  private initializeMockData() {
    const mockData: ReportData[] = [
      {
        date: new Date().toISOString(),
        description: 'Data usage report',
        newState: 'ACTIVE',
        source: '123456789',
        sourceType: 'SIM',
        type: 'DATA_USAGE',
        iccid: '123456789',
        startDate: '2023-01-01',
        endDate: new Date().toISOString(),
        totalUsage: 100
      },
      {
        date: new Date().toISOString(),
        description: 'SIM activated',
        newState: 'ACTIVE',
        source: '987654321',
        sourceType: 'SIM',
        type: 'ACTIVATION'
      }
    ];
    this.reportDataSubject.next(mockData);
    const stats = this.calculateStats(mockData);
    this.dashboardStatsSubject.next(stats);
  }

  // Update report data - handles both CSV and JSON formats
  updateReportData(data: string | any, format: 'CSV' | 'JSON' = 'CSV') {
    let parsedData: ReportData[];
    
    if (format === 'JSON' || typeof data === 'object') {
      parsedData = this.parseJSON(data);
    } else {
      parsedData = this.parseCSV(data);
    }
    
    this.reportDataSubject.next(parsedData);
    
    const stats = this.calculateStats(parsedData);
    this.dashboardStatsSubject.next(stats);
  }

  // Parse JSON data
  private parseJSON(data: any): ReportData[] {
    try {
      const jsonData = typeof data === 'string' ? JSON.parse(data) : data;
      const dataArray = Array.isArray(jsonData) ? jsonData : [jsonData];
      
      return dataArray.map((item: any) => ({
        date: item.Date || item.date || item['End Date'] || item.endDate || new Date().toISOString(),
        description: item.Description || item.description || `Usage: ${item.totalUsage || item['Total Usage'] || 0} MB`,
        newState: item['New State'] || item.newState || item.new_state || 'ACTIVE',
        source: item.Source || item.source || item.ICCID || item.iccid || '',
        sourceType: item['Source Type'] || item.sourceType || item.source_type || 'SIM',
        type: item.Type || item.type || 'DATA_USAGE',
        // Additional fields for usage reports
        iccid: item.ICCID || item.iccid || '',
        startDate: item['Start Date'] || item.startDate || '',
        endDate: item['End Date'] || item.endDate || '',
        totalUsage: parseFloat(item['Total Usage'] || item.totalUsage || 0)
      }));
    } catch (error) {
      console.error('Error parsing JSON data:', error);
      return [];
    }
  }

  // Parse CSV data - enhanced to handle different CSV formats
  private parseCSV(csvData: string): ReportData[] {
    try {
      const lines = csvData.trim().split('\n');
      if (lines.length < 2) return [];

      const headers = lines[0].split(',').map(h => h.trim());
      const data: ReportData[] = [];
      
      for (let i = 1; i < lines.length; i++) {
        const values = this.parseCSVLine(lines[i]);
        
        if (values.length >= headers.length) {
          const row: any = {};
          headers.forEach((header, index) => {
            row[header] = values[index] ? values[index].trim() : '';
          });
          
          // Map to ReportData structure
          const reportItem: ReportData = {
            date: row['End Date'] || row['Date'] || row['date'] || new Date().toISOString(),
            description: row['Description'] || row['description'] || `Usage: ${row['Total Usage'] || 0} MB`,
            newState: row['New State'] || row['newState'] || row['Status'] || 'ACTIVE',
            source: row['Source'] || row['ICCID'] || row['iccid'] || row['source'] || '',
            sourceType: row['Source Type'] || row['sourceType'] || 'SIM',
            type: row['Type'] || row['type'] || 'DATA_USAGE',
            // Additional fields
            iccid: row['ICCID'] || row['iccid'] || '',
            startDate: row['Start Date'] || row['startDate'] || '',
            endDate: row['End Date'] || row['endDate'] || '',
            totalUsage: parseFloat(row['Total Usage'] || row['totalUsage'] || 0)
          };
          
          data.push(reportItem);
        }
      }
      
      return data;
    } catch (error) {
      console.error('Error parsing CSV data:', error);
      return [];
    }
  }

  // Helper to parse CSV line (handles quoted values)
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }

  // Calculate dashboard statistics
  private calculateStats(data: ReportData[]): DashboardStats {
    const uniqueSims = new Set(data.map(item => item.source || item.iccid).filter(Boolean));
    
    const simStates = new Map<string, string>();
    let totalUsage = 0;
    
    data.forEach(item => {
      const simId = item.source || item.iccid;
      if (simId) {
        if (item.newState) {
          simStates.set(simId, item.newState.toUpperCase());
        }
        if (item.totalUsage) {
          totalUsage += item.totalUsage;
        }
      }
    });
    
    let activeSims = 0;
    let inactiveSims = 0;
    let provisionedSims = 0;
    
    simStates.forEach((state) => {
      if (state === 'ACTIVE') {
        activeSims++;
      } else if (state === 'INACTIVE') {
        inactiveSims++;
      } else if (state === 'PROVISIONED') {
        provisionedSims++;
      }
    });
    
    // If no state info, assume all are active
    if (simStates.size === 0 && uniqueSims.size > 0) {
      activeSims = uniqueSims.size;
    }
    
    const recentActivities = data
      .sort((a, b) => {
        const dateA = new Date(a.date || a.endDate || 0).getTime();
        const dateB = new Date(b.date || b.endDate || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 10);
    
    return {
      totalSims: uniqueSims.size,
      activeSims,
      inactiveSims,
      provisionedSims,
      lastUpdated: new Date(),
      recentActivities,
      totalUsage
    };
  }

  getCurrentStats(): DashboardStats {
    return this.dashboardStatsSubject.value;
  }

  clearData() {
    this.reportDataSubject.next([]);
    this.dashboardStatsSubject.next({
      totalSims: 0,
      activeSims: 0,
      inactiveSims: 0,
      provisionedSims: 0,
      lastUpdated: new Date(),
      recentActivities: []
    });
  }
}