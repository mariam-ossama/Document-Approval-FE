import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AuditEvent,
  DocumentFilters,
  DocumentRevision,
  DocumentStatistics,
  DocumentSubmission,
  ReviewDecision,
  TechnicalDocument
} from '../models/document.model';

export interface DocumentRepository {
  getAll(
    filters?: DocumentFilters
  ): Observable<TechnicalDocument[]>;

  getById(
    id: string
  ): Observable<TechnicalDocument>;

  submit(
    submission: DocumentSubmission
  ): Observable<TechnicalDocument>;

  revise(
    revision: DocumentRevision
  ): Observable<TechnicalDocument>;

  review(
    decision: ReviewDecision
  ): Observable<TechnicalDocument>;

  getStatistics(): Observable<DocumentStatistics>;

  getHistory(
    id: string
  ): Observable<AuditEvent[]>;

  getFile(
    id: string,
    version?: number,
    download?: boolean
  ): Observable<Blob>;
}

export const DOCUMENT_REPOSITORY =
  new InjectionToken<DocumentRepository>(
    'DOCUMENT_REPOSITORY'
  );