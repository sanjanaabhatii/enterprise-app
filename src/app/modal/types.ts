export interface SignupForm {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phoneNumber: string;
  dateOfBirth: string;
  isActive: boolean;
  roleId: string;
}

export interface Role {
  id: string;
  name: string;
}

export interface Connection {
  id: string;
  name: string;
  product: string;
  status: 'ACTIVE' | 'WARNING' | 'INACTIVE' | 'PROVISIONED';
  lastActivity: string;
  dataUsage: string;
  totalData: string;
}

export interface DashboardOrganization {
  id: string;
  name: string;
  connections: Connection[];
  simCompany: string;
  activeSims: number;
  totalSims: number;
  alerts: number;
  billingCycle: string;
  nextBillingDate: string;
}

export interface DashboardSimData {
  iccid: string;
  label: string;
  subscription: {
    subscriptionStatus: string;
  };
}

export interface ReportForm {
  report_type: string;
  iccids: string[];
  all_sim_cards: boolean;
  granularity: string;
  period: string;
  output_format: string;
}

export interface IccidOption {
  id: string;
  label: string;
}

export interface ReportsSimData {
  iccid: string;
  label: string;
  description: string;
  subscription: {
    subscriptionStatus: string;
  };
}

export interface ReportData {
  date: string;
  description: string;
  newState: string;
  source: string;
  sourceType: string;
  type: string;
  // For usage reports
  iccid?: string;
  startDate?: string;
  endDate?: string;
  totalUsage?: number;
}

export interface DashboardStats {
  totalSims: number;
  activeSims: number;
  inactiveSims: number;
  provisionedSims: number;
  lastUpdated: Date;
  recentActivities: ReportData[];
  totalUsage?: number;
}

export interface SimCardDetailsSimData {
  iccid: string;
  label: string;
  description: string;
  simType: string;
  primaryMsisdn: string;
  primaryImsi: string;
  subscription: {
    servicePackId: string;
    subscriptionStatus: string;
  };
  organization: string;
  imei?: string;
  dates: {
    firstActivationDate?: string;
  };
}

export interface TableColumn {
  key: string;
  label: string;
  visible: boolean;
}

export interface NotificationData {
  type: string;
  sourceType: string;
  source: string;
  date: string;
  object: string;
  state: string;
  value: string;
}

export interface UserForm {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phoneNumber: string;
  dateOfBirth: string;
  isActive: boolean;
  roleId: string;
}

export interface OrganizationForm {
  name: string;
  password: string;
  company_description: string;
  email: string;
  contact_phone: string;
  role: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  dateJoined: string;
  organization: string;
}

export interface OrganizationDetailsOrganization {
  id: string;
  name: string;
  password: string;
  company_description: string;
  email: string;
  contact_phone: string | null;
  role: string | null;
  metadata: any;
}