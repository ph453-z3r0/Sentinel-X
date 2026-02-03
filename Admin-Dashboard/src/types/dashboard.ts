export type ThreatLevel = 'critical' | 'high' | 'medium' | 'low';
export type CaseStatus = 'open' | 'investigating' | 'escalated' | 'closed' | 'false_positive';

export interface Evidence {
  id: string;
  type: 'screenshot' | 'document' | 'log' | 'forensic';
  url: string;
  filename: string;
  uploadedAt: string;
  metadata?: Record<string, string>;
}

export interface CaseData {
  id: string;
  caseNumber: string;
  title: string;
  description: string;
  threatLevel: ThreatLevel;
  status: CaseStatus;
  scammerPhone?: string;
  scammerEmail?: string;
  victimId: string;
  victimName: string;
  reportedAt: string;
  updatedAt: string;
  location?: {
    lat: number;
    lng: number;
    city?: string;
    country?: string;
  };
  evidence: Evidence[];
  linkedCases: string[];
  assignedTo?: string;
  tags: string[];
}

export interface GraphNode {
  id: string;
  type: 'scammer' | 'victim' | 'syndicate' | 'case';
  label: string;
  threatLevel?: ThreatLevel;
  metadata?: Record<string, string>;
}

export interface GraphLink {
  source: string;
  target: string;
  type: 'reported_by' | 'linked_to' | 'part_of' | 'contacted';
}

export interface SystemHealth {
  name: string;
  status: 'online' | 'offline' | 'warning';
  latency?: number;
  lastChecked: string;
  usage?: number;
  unit?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  source: string;
}
