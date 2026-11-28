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

export type FileFormat = 'PDF' | 'PNG' | 'JPG' | 'JPEG';

export const FILE_FORMATS: FileFormat[] = [
  'PDF',
  'PNG',
  'JPG',
  'JPEG'
];

export interface AuditEvent {
  id: string;
  action: string;
  performedBy: string;
  timestamp: string;
  remarks?: string | null;
}

export interface DocumentVersion {
  version: number;
  fileName: string;
  fileFormat: FileFormat;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: string;
  notes?: string | null;
}

export interface TechnicalDocument {
  id: string;
  title: string;
  description?: string | null;

  department: Department;
  authorId: string;
  authorName: string;

  type: DocumentType;
  fileFormat: FileFormat;
  fileName: string;
  fileSize: number;
  fileUrl: string;

  version: number;
  status: DocumentStatus;

  submittedAt: string;
  updatedAt: string;
  reviewedAt?: string | null;

  feedback?: string | null;
  reviewedBy?: string | null;

  history: AuditEvent[];
  versions: DocumentVersion[];
}

export interface DocumentSubmission {
  title: string;
  description: string;
  department: Department;
  type: DocumentType;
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
}

export interface DocumentStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface DocumentFilters {
  search?: string;
  status?: DocumentStatus;
  department?: Department;
}