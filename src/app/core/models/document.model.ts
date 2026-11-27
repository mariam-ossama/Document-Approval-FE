
import { Department } from './user.model';

export type DocumentStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'Rejected';

export type DocumentType =
  | 'Geological Report'
  | 'Seismic Interpretation'
  | 'Well Log'
  | 'Drilling Program'
  | 'Monthly Production Report';

export const DOCUMENT_TYPES: DocumentType[] = [
  'Geological Report',
  'Seismic Interpretation',
  'Well Log',
  'Drilling Program',
  'Monthly Production Report'
];

export type FileFormat =
  | 'PDF'
  | 'PNG'
  | 'JPG'
  | 'JPEG';

export const FILE_FORMATS: FileFormat[] = [
  'PDF',
  'PNG',
  'JPG',
  'JPEG'
];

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
  fileFormat: FileFormat;

  fileName: string;
  fileSize: number;
  fileUrl?: string;
  previewUrl?: string;

  version: number;
  status: DocumentStatus;
  priority: DocumentPriority;

  gate: number;
  slaHours: number;

  submittedAt: string;
  updatedAt: string;

  feedback?: string;
  reviewedBy?: string;

  history: AuditEvent[];
  versions: DocumentVersion[];
}

export interface DocumentSubmission {
  title: string;
  description: string;
  wellId: string;
  department: Department;
  type: DocumentType;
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
  decision: 'Approved' | 'Rejected';
  remarks: string;
  reviewer: string;
}

export interface DocumentStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}
