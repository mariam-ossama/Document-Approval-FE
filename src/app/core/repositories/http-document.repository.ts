
import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../environmemts/environment';

import {
  AuditEvent,
  DocumentFilters,
  DocumentRevision,
  DocumentStatistics,
  DocumentSubmission,
  ReviewDecision,
  TechnicalDocument
} from '../models/document.model';

import { DocumentRepository } from './document.repository';

import {
  DOCUMENT_STATUS_API_MAP,
  DOCUMENT_TYPE_API_MAP
} from '../utils/document-enum.utils';

@Injectable()
export class HttpDocumentRepository
  implements DocumentRepository {

  private readonly http = inject(HttpClient);

  private readonly endpoint =
    `${environment.apiBaseUrl}/documents`;

  getAll(
    filters?: DocumentFilters
  ): Observable<TechnicalDocument[]> {
    let params = new HttpParams();

    if (filters?.search?.trim()) {
      params = params.set(
        'search',
        filters.search.trim()
      );
    }

    if (filters?.status) {
      params = params.set(
        'status',
        DOCUMENT_STATUS_API_MAP[filters.status]
      );
    }

    if (filters?.department) {
      params = params.set(
        'department',
        filters.department
      );
    }

    return this.http.get<TechnicalDocument[]>(
      this.endpoint,
      { params }
    );
  }

  getById(
    id: string
  ): Observable<TechnicalDocument> {
    return this.http.get<TechnicalDocument>(
      `${this.endpoint}/${id}`
    );
  }

  submit(
    submission: DocumentSubmission
  ): Observable<TechnicalDocument> {
    const formData = new FormData();

    formData.append('Title', submission.title);
    formData.append(
      'Description',
      submission.description
    );
    formData.append(
      'Department',
      submission.department
    );
    formData.append(
      'Type',
      DOCUMENT_TYPE_API_MAP[submission.type]
    );
    formData.append(
      'File',
      submission.file,
      submission.file.name
    );

    return this.http.post<TechnicalDocument>(
      this.endpoint,
      formData
    );
  }

  revise(
    revision: DocumentRevision
  ): Observable<TechnicalDocument> {
    const formData = new FormData();

    formData.append('Notes', revision.notes);
    formData.append(
      'File',
      revision.file,
      revision.file.name
    );

    return this.http.post<TechnicalDocument>(
      `${this.endpoint}/${revision.documentId}/resubmit`,
      formData
    );
  }

  review(
    review: ReviewDecision
  ): Observable<TechnicalDocument> {
    return this.http.patch<TechnicalDocument>(
      `${this.endpoint}/${review.documentId}/review`,
      {
        decision: review.decision,
        remarks: review.remarks
      }
    );
  }

  getStatistics(): Observable<DocumentStatistics> {
    return this.http.get<DocumentStatistics>(
      `${this.endpoint}/statistics`
    );
  }

  getHistory(
    id: string
  ): Observable<AuditEvent[]> {
    return this.http.get<AuditEvent[]>(
      `${this.endpoint}/${id}/history`
    );
  }

  getFile(
    id: string,
    version?: number,
    download = false
  ): Observable<Blob> {
    let params = new HttpParams().set(
      'download',
      download.toString()
    );

    if (version !== undefined) {
      params = params.set(
        'version',
        version.toString()
      );
    }

    return this.http.get(
      `${this.endpoint}/${id}/file`,
      {
        params,
        responseType: 'blob'
      }
    );
  }
}