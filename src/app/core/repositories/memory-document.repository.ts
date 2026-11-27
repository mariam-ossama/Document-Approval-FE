
import { Injectable } from '@angular/core';
import { defer, of } from 'rxjs';

import { DOCUMENTS } from '../data/documents.data';
import { DocumentRepository } from './document.repository';

import {
  TechnicalDocument,
  DocumentSubmission,
  DocumentRevision,
  ReviewDecision,
  DocumentType
} from '../models/document.model';

import { User } from '../models/user.model';

@Injectable()
export class MemoryDocumentRepository
  implements DocumentRepository {

  private documents = structuredClone(DOCUMENTS);

  getAll() {
    return of(structuredClone(this.documents));
  }

  submit(submission: DocumentSubmission, user: User) {
    return defer(() => {
      const now = new Date().toISOString();

      const extension = this.getDocumentType(submission.file);

      const document: TechnicalDocument = {
        id: `GEO-${Date.now()}`,
        title: submission.title,
        description: submission.description,
        wellId: submission.wellId,
        department: submission.department,
        authorId: user.id,
        authorName: user.fullName,
        type: extension,
        fileName: submission.file.name,
        fileSize: submission.file.size,
        fileUrl: URL.createObjectURL(submission.file),
        version: 1,
        status: 'Pending Review',
        priority: submission.priority,
        gate: 2,
        submittedAt: now,
        updatedAt: now,
        slaHours: 48,
        feedback: '',
        history: [
          {
            id: crypto.randomUUID(),
            action: 'Document submitted',
            performedBy: user.fullName,
            timestamp: now
          }
        ],
        versions: [
          {
            version: 1,
            fileName: submission.file.name,
            uploadedAt: now,
            uploadedBy: user.fullName
          }
        ]
      };

      this.documents.unshift(document);

      return of(structuredClone(document));
    });
  }

  revise(revision: DocumentRevision, user: User) {
    return defer(() => {
      const document = this.findDocument(
        revision.documentId
      );

      if (document.authorId !== user.id) {
        throw new Error('Unauthorized revision.');
      }

      if (document.status !== 'Needs Revision') {
        throw new Error('Document is not awaiting revision.');
      }

      const now = new Date().toISOString();

      if (document.fileUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(document.fileUrl);
      }

      document.version++;
      document.fileName = revision.file.name;
      document.fileSize = revision.file.size;
      document.fileUrl = URL.createObjectURL(revision.file);

      document.type = this.getDocumentType(revision.file);

      document.status = 'Pending Review';
      document.updatedAt = now;
      document.slaHours = 48;

      document.versions.push({
        version: document.version,
        fileName: revision.file.name,
        uploadedAt: now,
        uploadedBy: user.fullName,
        notes: revision.notes
      });

      document.history.push({
        id: crypto.randomUUID(),
        action: 'Corrected version submitted',
        performedBy: user.fullName,
        timestamp: now,
        remarks: revision.notes
      });

      return of(structuredClone(document));
    });
  }

  review(decision: ReviewDecision) {
    return defer(() => {
      const document = this.findDocument(
        decision.documentId
      );

      if (document.status !== 'Pending Review') {
        throw new Error('Document is not pending review.');
      }

      if (
        decision.decision === 'Needs Revision' &&
        !decision.remarks.trim()
      ) {
        throw new Error('Rejection remarks are required.');
      }

      const now = new Date().toISOString();

      document.status = decision.decision;
      document.reviewedBy = decision.reviewer;
      document.feedback = decision.remarks;
      document.updatedAt = now;
      document.gate = 4;

      document.history.push({
        id: crypto.randomUUID(),
        action: decision.decision,
        performedBy: decision.reviewer,
        timestamp: now,
        remarks: decision.remarks
      });

      return of(structuredClone(document));
    });
  }

  private findDocument(id: string): TechnicalDocument {
    const document = this.documents.find(
      item => item.id === id
    );

    if (!document) {
      throw new Error('Document not found.');
    }

    return document;
  }
  private getDocumentType(file: File): DocumentType {
  const extension = file.name
    .split('.')
    .pop()
    ?.toUpperCase();

  switch (extension) {
    case 'PDF':
      return 'PDF';

    case 'DWG':
      return 'DWG';

    case 'DXF':
      return 'DXF';

    case 'TIF':
    case 'TIFF':
      return 'TIFF';

    default:
      throw new Error('Unsupported document format.');
  }
}
}
