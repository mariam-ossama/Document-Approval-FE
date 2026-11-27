
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { firstValueFrom } from 'rxjs';

import {
  TechnicalDocument,
  DocumentSubmission,
  DocumentRevision,
  ReviewDecision,
  DocumentStatistics
} from '../models/document.model';

import {
  DOCUMENT_REPOSITORY
} from '../repositories/document.repository';

import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class DocumentStore {
  private readonly repository = inject(
    DOCUMENT_REPOSITORY
  );

  private readonly auth = inject(AuthService);

  private readonly state = signal<TechnicalDocument[]>([]);

  readonly documents = this.state.asReadonly();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  
readonly myDocuments = computed<TechnicalDocument[]>(() => {
  const user = this.auth.currentUser();

  if (!user) {
    return [];
  }

  if (user.role === 'Manager') {
    return this.documents();
  }

  return this.documents().filter(
    document => document.authorId === user.id
  );
});


  
readonly pendingDocuments = computed(() =>
  this.documents()
    .filter(document =>
      document.status === 'Pending Approval'
    )
    .sort((a, b) => a.slaHours - b.slaHours)
);

  
readonly statistics = computed<DocumentStatistics>(() => {
  const documents = this.myDocuments();

  return {
    total: documents.length,

    pending: documents.filter(
      document =>
        document.status === 'Pending Approval'
    ).length,

    approved: documents.filter(
      document =>
        document.status === 'Approved'
    ).length,

    rejected: documents.filter(
      document =>
        document.status === 'Rejected'
    ).length
  };
});

  constructor() {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const documents = await firstValueFrom(
        this.repository.getAll()
      );

      this.state.set(documents);
    } catch (error) {
      this.setError(error);
    } finally {
      this.loading.set(false);
    }
  }

  async submit(
    submission: DocumentSubmission
  ): Promise<TechnicalDocument> {
    const user = this.auth.currentUser();

    if (!user || user.role !== 'Engineer') {
      throw new Error('Only engineers can submit documents.');
    }

    const document = await firstValueFrom(
      this.repository.submit(submission, user)
    );

    this.state.update(items => [document, ...items]);

    return document;
  }

  async revise(
    revision: DocumentRevision
  ): Promise<TechnicalDocument> {
    const user = this.auth.currentUser();

    if (!user) {
      throw new Error('Authentication required.');
    }

    const document = await firstValueFrom(
      this.repository.revise(revision, user)
    );

    this.updateDocument(document);

    return document;
  }

  async review(
  documentId: string,
  decision: ReviewDecision['decision'],
  remarks: string
): Promise<TechnicalDocument> {
    const user = this.auth.currentUser();

    if (!user || user.role !== 'Manager') {
      throw new Error('Manager access required.');
    }

    const document = await firstValueFrom(
      this.repository.review({
        documentId,
        decision,
        remarks,
        reviewer: user.fullName
      })
    );

    this.updateDocument(document);

    return document;
  }

  private updateDocument(document: TechnicalDocument): void {
    this.state.update(items =>
      items.map(item =>
        item.id === document.id ? document : item
      )
    );
  }

  private setError(error: unknown): void {
    this.error.set(
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'
    );
  }
}
