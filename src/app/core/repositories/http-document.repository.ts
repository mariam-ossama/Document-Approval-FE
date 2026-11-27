
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environmemts/environment';

import { DocumentRepository } from './document.repository';

import {
  TechnicalDocument,
  DocumentSubmission,
  DocumentRevision,
  ReviewDecision
} from '../models/document.model';

import { User } from '../models/user.model';

@Injectable()
export class HttpDocumentRepository
  implements DocumentRepository {

  private readonly http = inject(HttpClient);

  private readonly endpoint =
    `${environment.apiBaseUrl}/documents`;

  getAll() {
    return this.http.get<TechnicalDocument[]>(
      this.endpoint
    );
  }

  
submit(submission: DocumentSubmission, user: User) {

  const formData = new FormData();

  formData.append('title', submission.title);
  formData.append('description', submission.description);
  formData.append('wellId', submission.wellId);
  formData.append('department', submission.department);
  formData.append('type', submission.type);
  formData.append('priority', submission.priority);

  formData.append(
    'file',
    submission.file,
    submission.file.name
  );

  return this.http.post<TechnicalDocument>(
    this.endpoint,
    formData
  );
}

  revise(revision: DocumentRevision, user: User) {
    const formData = new FormData();

    formData.append('notes', revision.notes);

    formData.append(
      'file',
      revision.file,
      revision.file.name
    );

    return this.http.post<TechnicalDocument>(
      `${this.endpoint}/${encodeURIComponent(revision.documentId)}/revisions`,
      formData
    );
  }

  review(decision: ReviewDecision) {
    return this.http.post<TechnicalDocument>(
      `${this.endpoint}/${encodeURIComponent(decision.documentId)}/decision`,
      {
        decision: decision.decision,
        remarks: decision.remarks
      }
    );
  }
}
