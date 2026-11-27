
import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';

import {
  TechnicalDocument,
  DocumentSubmission,
  DocumentRevision,
  ReviewDecision
} from '../models/document.model';

import { User } from '../models/user.model';

export interface DocumentRepository {
  getAll(): Observable<TechnicalDocument[]>;

  submit(
    submission: DocumentSubmission,
    user: User
  ): Observable<TechnicalDocument>;

  revise(
    revision: DocumentRevision,
    user: User
  ): Observable<TechnicalDocument>;

  review(
    decision: ReviewDecision
  ): Observable<TechnicalDocument>;
}

export const DOCUMENT_REPOSITORY =
  new InjectionToken<DocumentRepository>(
    'DOCUMENT_REPOSITORY'
  );