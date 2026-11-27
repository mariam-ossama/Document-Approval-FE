
import { Injectable } from '@angular/core';
import { defer, of } from 'rxjs';

import { DOCUMENTS } from '../data/documents.data';
import { DocumentRepository } from './document.repository';

import {
  TechnicalDocument,
  DocumentSubmission,
  DocumentRevision,
  ReviewDecision,
  FileFormat,
  FILE_FORMATS,
  DOCUMENT_TYPES
} from '../models/document.model';

import { User } from '../models/user.model';

@Injectable()
export class MemoryDocumentRepository
  implements DocumentRepository {

  private documents: TechnicalDocument[] =
    structuredClone(DOCUMENTS);

  getAll() {
    return of(structuredClone(this.documents));
  }

  // ==========================================
  // Submit a new document
  // ==========================================

  submit(submission: DocumentSubmission, user: User) {
    return defer(() => {

      if (user.role !== 'Engineer') {
        throw new Error(
          'Only engineers can submit documents.'
        );
      }

      if (!submission.title.trim()) {
        throw new Error('Document title is required.');
      }

      if (!DOCUMENT_TYPES.includes(submission.type)) {
        throw new Error('Invalid document type.');
      }

      const now = new Date().toISOString();

      const fileFormat = this.getFileFormat(
        submission.file
      );

      const fileUrl = URL.createObjectURL(
        submission.file
      );

      const document: TechnicalDocument = {
        id: `GEO-${crypto.randomUUID()}`,

        title: submission.title.trim(),
        description: submission.description,
        wellId: submission.wellId,
        department: submission.department,

        authorId: user.id,
        authorName: user.fullName,

        type: submission.type,
        fileFormat: fileFormat,

        fileName: submission.file.name,
        fileSize: submission.file.size,
        fileUrl: fileUrl,

        previewUrl:
          fileFormat !== 'PDF'
            ? fileUrl
            : undefined,

        version: 1,
        status: 'Pending Approval',

        priority: submission.priority,
        gate: 2,
        slaHours: 48,

        submittedAt: now,
        updatedAt: now,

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

  // ==========================================
  // Resubmit a rejected document
  // ==========================================

  revise(revision: DocumentRevision, user: User) {
    return defer(() => {

      if (user.role !== 'Engineer') {
        throw new Error(
          'Only engineers can revise documents.'
        );
      }

      const document = this.findDocument(
        revision.documentId
      );

      if (document.authorId !== user.id) {
        throw new Error('Unauthorized revision.');
      }

      if (document.status !== 'Rejected') {
        throw new Error(
          'Only rejected documents can be resubmitted.'
        );
      }

      if (!revision.notes.trim()) {
        throw new Error('Revision notes are required.');
      }

      const now = new Date().toISOString();

      // Validate before modifying the existing document.
      const fileFormat = this.getFileFormat(
        revision.file
      );

      const newFileUrl = URL.createObjectURL(
        revision.file
      );

      const previousFileUrl = document.fileUrl;

      document.version++;

      document.fileName = revision.file.name;
      document.fileSize = revision.file.size;

      document.fileFormat = fileFormat;
      document.fileUrl = newFileUrl;

      document.previewUrl =
        fileFormat !== 'PDF'
          ? newFileUrl
          : undefined;

      // Document category remains unchanged.
      // Only the attached file and its format change.

      document.status = 'Pending Approval';

      document.updatedAt = now;
      document.slaHours = 48;
      document.gate = 2;

      document.feedback = '';
      document.reviewedBy = undefined;

      document.versions.push({
        version: document.version,
        fileName: revision.file.name,
        uploadedAt: now,
        uploadedBy: user.fullName,
        notes: revision.notes.trim()
      });

      document.history.push({
        id: crypto.randomUUID(),
        action: 'Corrected version submitted',
        performedBy: user.fullName,
        timestamp: now,
        remarks: revision.notes.trim()
      });

      if (previousFileUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previousFileUrl);
      }

      return of(structuredClone(document));
    });
  }

  // ==========================================
  // Approve or reject a document
  // ==========================================

  review(decision: ReviewDecision) {
    return defer(() => {

      const document = this.findDocument(
        decision.documentId
      );

      if (document.status !== 'Pending Approval') {
        throw new Error(
          'Document is not pending approval.'
        );
      }

      if (
        decision.decision !== 'Approved' &&
        decision.decision !== 'Rejected'
      ) {
        throw new Error('Invalid review decision.');
      }

      if (
        decision.decision === 'Rejected' &&
        !decision.remarks.trim()
      ) {
        throw new Error(
          'Rejection remarks are required.'
        );
      }

      const now = new Date().toISOString();

      document.status = decision.decision;
      document.reviewedBy = decision.reviewer;
      document.feedback = decision.remarks.trim();
      document.updatedAt = now;

      document.gate =
        decision.decision === 'Approved' ? 4 : 2;

      document.history.push({
        id: crypto.randomUUID(),
        action: decision.decision,
        performedBy: decision.reviewer,
        timestamp: now,
        remarks: decision.remarks.trim()
      });

      return of(structuredClone(document));
    });
  }

  // ==========================================
  // Find document
  // ==========================================

  private findDocument(id: string): TechnicalDocument {
    const document = this.documents.find(
      item => item.id === id
    );

    if (!document) {
      throw new Error('Document not found.');
    }

    return document;
  }

  // ==========================================
  // Validate file and determine its format
  // ==========================================

  private getFileFormat(file: File): FileFormat {
    const extension = file.name
      .split('.')
      .pop()
      ?.toUpperCase();

    const maxSize = 50 * 1024 * 1024;

    if (file.size === 0) {
      throw new Error('The selected file is empty.');
    }

    if (file.size > maxSize) {
      throw new Error(
        'The selected file exceeds the 50 MB limit.'
      );
    }

    if (
      !extension ||
      !FILE_FORMATS.includes(extension as FileFormat)
    ) {
      throw new Error(
        'Unsupported file format. Please upload PDF, PNG, JPG or JPEG.'
      );
    }

    return extension as FileFormat;
  }
}
