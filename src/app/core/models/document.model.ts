
import { Department } from './user.model';

export type DocumentStatus =
  | 'Pending Review'
  | 'Approved'
  | 'Needs Revision';

export type DocumentType =
  | 'PDF'
  | 'DWG'
  | 'DXF'
  | 'TIFF';

export type DocumentPriority =
  | 'Critical'
  | 'High'
  | 'Normal';

export interface AuditEvent {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  remarks?: string;
}

export interface DocumentVersion {
  version: number;
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  notes?: string;
}

export interface TechnicalDocument {
  id: string;
  title: string;
  description: string;
  wellId: string;
  department: Department;
  authorId: string;
  authorName: string;
  type: DocumentType;
  fileName: string;
  fileSize: number;
  version: number;
  status: DocumentStatus;
  priority: DocumentPriority;
  gate: number;
  submittedAt: string;
  updatedAt: string;
  slaHours: number;
  feedback?: string;
  reviewedBy?: string;
  previewUrl?: string;
  fileUrl?: string;
  history: AuditEvent[];
  versions: DocumentVersion[];
}

export interface DocumentSubmission {
  title: string;
  description: string;
  wellId: string;
  department: Department;
  priority: DocumentPriority;
  file: File;
}

export interface DocumentRevision {
  documentId: string;
  file: File;
  notes: string;
}

export interface ReviewDecision {
  documentId: string;
  decision: 'Approved' | 'Needs Revision';
  remarks: string;
  reviewer: string;
}

export interface DocumentStatistics {
  total: number;
  pending: number;
  approved: number;
  needsRevision: number;
}
