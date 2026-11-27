
import { TechnicalDocument } from '../models/document.model';

function createDocument(
  values: Partial<TechnicalDocument> &
    Pick<TechnicalDocument, 'id' | 'title'>
): TechnicalDocument {
  const document: TechnicalDocument = {
    description: 'Technical engineering document',
    wellId: 'WD-04',
    department: 'Exploration',
    authorId: 'USR-001',
    authorName: 'Ahmed El-Mansoury',
    type: 'PDF',
    fileName: `${values.id}.pdf`,
    fileSize: 2457600,
    version: 1,
    status: 'Pending Review',
    priority: 'Normal',
    gate: 2,
    submittedAt: '2024-10-21T09:30:00',
    updatedAt: '2024-10-21T09:30:00',
    slaHours: 48,
    history: [],
    versions: [],
    ...values
  };

  document.history = [
    {
      id: `${document.id}-EVENT-1`,
      action: 'Document submitted',
      performedBy: document.authorName,
      timestamp: document.submittedAt
    }
  ];

  document.versions = [
    {
      version: document.version,
      fileName: document.fileName,
      uploadedAt: document.submittedAt,
      uploadedBy: document.authorName
    }
  ];

  if (document.status !== 'Pending Review') {
    document.history.push({
      id: `${document.id}-EVENT-2`,
      action: document.status,
      performedBy: 'Mona',
      timestamp: document.updatedAt,
      remarks: document.feedback
    });
  }

  return document;
}

export const DOCUMENTS: TechnicalDocument[] = [
  createDocument({
    id: 'GEO-EXP-2024-001',
    title: 'Seismic Horizon Interpretation Report',
    wellId: 'WD-01',
    status: 'Approved',
    gate: 4,
    reviewedBy: 'Mona'
  }),

  createDocument({
    id: 'GEO-EXP-2024-002',
    title: 'Subsurface Structural Mapping',
    wellId: 'WD-02',
    status: 'Pending Review',
    type: 'DWG',
    fileName: 'structural_mapping.dwg',
    gate: 2,
    priority: 'High',
    slaHours: 2
  }),

  createDocument({
    id: 'GEO-EXP-2024-003',
    title: 'Petrophysical Evaluation Report',
    wellId: 'WD-03',
    status: 'Approved',
    gate: 4,
    reviewedBy: 'Mona'
  }),

  createDocument({
    id: 'GEO-EXP-2024-004',
    title: 'Western Desert Well-04 Geological Core Analysis',
    wellId: 'WD-04',
    status: 'Needs Revision',
    priority: 'Critical',
    gate: 4,
    version: 2,
    reviewedBy: 'Mona',
    feedback:
      'Porosity log section on page 4 is missing core permeability correlation. Please update and resubmit.'
  }),

  createDocument({
    id: 'GEO-EXP-2024-005',
    title: 'Reservoir Characterization Study',
    wellId: 'WD-05',
    status: 'Pending Review',
    gate: 3,
    priority: 'High',
    slaHours: 8
  }),

  createDocument({
    id: 'GEO-EXP-2024-006',
    title: 'Formation Pressure Analysis',
    wellId: 'WD-06',
    status: 'Approved',
    gate: 4,
    reviewedBy: 'Mona'
  }),

  createDocument({
    id: 'DOC-9822',
    title: 'Monthly Production Well Logging Report',
    department: 'Production',
    authorId: 'USR-002',
    authorName: 'Sara',
    wellId: 'PRD-8821',
    priority: 'Critical',
    status: 'Pending Review',
    slaHours: 4,
    gate: 4
  }),

  createDocument({
    id: 'GEO-PRD-2024-002',
    title: 'Production Flow Rate Analysis',
    department: 'Production',
    authorId: 'USR-002',
    authorName: 'Sara',
    wellId: 'PRD-02',
    status: 'Approved',
    gate: 4
  })
];
