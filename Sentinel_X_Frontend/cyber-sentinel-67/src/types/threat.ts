export type ThreatSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type IndicatorType = 'ip' | 'url' | 'domain' | 'phone' | 'hash';

export type IncidentType = 'phishing' | 'malware' | 'ransomware' | 'ddos' | 'data_breach' | 'fraud' | 'other';

export type UserRole = 'analyst' | 'investigator' | 'admin';

export interface ThreatIndicator {
  id: string;
  type: IndicatorType;
  value: string;
  riskScore: number;
  severity: ThreatSeverity;
  confidence: number;
  linkedCampaigns: string[];
  firstSeen: string;
  lastSeen: string;
  tags: string[];
  relatedCases?: number; // Optional as it might come from backend
  source?: string;
  status?: string;
}

export interface ThreatAlert {
  id: string;
  title: string;
  description: string;
  severity: ThreatSeverity;
  timestamp: string;
  source: string;
  indicator?: ThreatIndicator;
  acknowledged: boolean;
  investigatorId?: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  severity: ThreatSeverity;
  startDate: string;
  endDate?: string;
  indicators: string[];
  active: boolean;
}

export interface Evidence {
  id: string;
  incidentId: string;
  type: 'screenshot' | 'url' | 'call_metadata' | 'document';
  filename?: string;
  url?: string;
  hash: string;
  uploadedAt: string;
  uploadedBy: string;
  chainOfCustody: CustodyEvent[];
}

export interface CustodyEvent {
  timestamp: string;
  action: string;
  actor: string;
  notes?: string;
}

export interface Incident {
  id: string;
  type: IncidentType;
  title: string;
  description: string;
  severity: ThreatSeverity;
  indicators: string[];
  evidence: Evidence[];
  createdAt: string;
  updatedAt: string;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  assignedTo?: string;
}

export interface GraphNode {
  id: string;
  type: 'ip' | 'domain' | 'malware' | 'campaign' | 'actor';
  label: string;
  severity: ThreatSeverity;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
}

export interface DashboardStats {
  totalThreats: number;
  criticalThreats: number;
  activeCampaigns: number;
  pendingAlerts: number;
  riskScore: number;
  riskFactors?: { name: string; impact: 'High' | 'Medium' | 'Low'; value: number }[];
  threatsOverTime: { date: string; count: number }[];
  attackTypeDistribution: { type: string; count: number; color: string }[];
}
