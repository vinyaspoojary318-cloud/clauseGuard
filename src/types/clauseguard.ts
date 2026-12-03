export type EngagementType = "Retainer" | "Fixed-Scope" | "Milestone";
export type ProjectStatus = "Active" | "At Risk" | "Completed";
export type RequestChannel = "Email" | "Slack" | "Call Notes" | "Ticket";
export type RequestUrgency = "Low" | "Medium" | "High";
export type ScopeVerdict = "in_scope" | "borderline" | "out_of_scope";
export type RequestStatus =
  | "Pending Audit"
  | "Approved (In-Scope)"
  | "Change Order Drafted"
  | "Declined";

export interface Deliverable {
  id: string;
  title: string;
  description: string;
  allocatedHours: number;
  exclusions: string[];
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  engagementType: EngagementType;
  hourlyRate: number;
  monthlyRetainerHours: number;
  hoursUsed: number;
  status: ProjectStatus;
  startDate: string;
  deliverables: Deliverable[];
}

export interface ChangeOrderAddendum {
  id: string;
  title: string;
  summary: string;
  scopeAddition: string;
  feeBreakdown: string;
  timelineImpact: string;
  approvalClause: string;
  generatedAt: string;
}

export interface ScopeAnalysis {
  verdict: ScopeVerdict;
  confidence: number;
  driftScore: number;
  matchedDeliverable: string | null;
  reasoning: string;
  estimatedHours: number;
  estimatedCost: number;
  riskFlags: string[];
  changeOrderAddendum: ChangeOrderAddendum | null;
  modelUsed: string;
  analyzedAt: string;
}

export interface ScopeRequest {
  id: string;
  projectId: string;
  requesterName: string;
  channel: RequestChannel;
  title: string;
  description: string;
  urgency: RequestUrgency;
  status: RequestStatus;
  createdAt: string;
  analysis: ScopeAnalysis | null;
}
