import {
  DocumentStatus,
  DocumentType
} from '../models/document.model';

export const DOCUMENT_TYPE_API_MAP:
  Record<DocumentType, string> = {
    'Geological Report': 'GeologicalReport',
    'Seismic Interpretation': 'SeismicInterpretation',
    'Well Log': 'WellLog',
    'Drilling Program': 'DrillingProgram',
    'Monthly Production Report': 'MonthlyProductionReport'
  };

export const DOCUMENT_STATUS_API_MAP:
  Record<DocumentStatus, string> = {
    'Pending Approval': 'PendingApproval',
    'Approved': 'Approved',
    'Rejected': 'Rejected'
  };