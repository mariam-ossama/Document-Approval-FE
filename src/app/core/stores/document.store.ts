
import {
  Injectable,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';

import { firstValueFrom } from 'rxjs';

import {
  AuditEvent,
  DocumentFilters,
  DocumentRevision,
  DocumentStatistics,
  DocumentSubmission,
  ReviewDecision,
  TechnicalDocument
} from '../models/document.model';

import {
  DOCUMENT_REPOSITORY
} from '../repositories/document.repository';

import { AuthService } from '../services/auth.service';
import { getApiErrorMessage } from '../utils/api-error.utils';

const EMPTY_STATISTICS: DocumentStatistics = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
};

@Injectable({
  providedIn: 'root'
})
export class DocumentStore {
  private readonly repository = inject(DOCUMENT_REPOSITORY);
  private readonly auth = inject(AuthService);

  private requestId = 0;

  private readonly documentState =
    signal<TechnicalDocument[]>([]);

  private readonly statisticsState =
    signal<DocumentStatistics>(EMPTY_STATISTICS);

  readonly documents = this.documentState.asReadonly();

  readonly statistics = this.statisticsState.asReadonly();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly myDocuments = computed(() => {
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
    this.myDocuments()
      .filter(
        document => document.status === 'Pending Approval'
      )
      .sort(
        (a, b) =>
          Date.parse(a.submittedAt) -
          Date.parse(b.submittedAt)
      )
  );

  readonly rejectedDocuments = computed(() =>
    this.myDocuments().filter(
      document => document.status === 'Rejected'
    )
  );

  readonly approvedDocuments = computed(() =>
    this.myDocuments().filter(
      document => document.status === 'Approved'
    )
  );

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();

      untracked(() => {
        this.clear();

        if (user) {
          void this.load();
        }
      });
    });
  }

  async load(
    filters?: DocumentFilters
  ): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      this.clear();
      return;
    }

    const currentRequest = ++this.requestId;
    const token = this.auth.accessToken();

    this.loading.set(true);
    this.error.set(null);

    try {
      const [documents, statistics] = await Promise.all([
        firstValueFrom(
          this.repository.getAll(filters)
        ),
        firstValueFrom(
          this.repository.getStatistics()
        )
      ]);

      if (
        currentRequest !== this.requestId ||
        token !== this.auth.accessToken()
      ) {
        return;
      }

      this.documentState.set(documents);
      this.statisticsState.set(statistics);
    } catch (error) {
      if (
        currentRequest === this.requestId &&
        token === this.auth.accessToken()
      ) {
        this.error.set(getApiErrorMessage(error));
      }
    } finally {
      if (currentRequest === this.requestId) {
        this.loading.set(false);
      }
    }
  }

  async getById(
    id: string
  ): Promise<TechnicalDocument> {
    return firstValueFrom(
      this.repository.getById(id)
    );
  }

  async getHistory(
    id: string
  ): Promise<AuditEvent[]> {
    return firstValueFrom(
      this.repository.getHistory(id)
    );
  }

  async submit(
    submission: DocumentSubmission
  ): Promise<TechnicalDocument> {
    if (!this.auth.isEngineer()) {
      throw new Error(
        'Only engineers can submit documents.'
      );
    }

    const token = this.auth.accessToken();

    const document = await firstValueFrom(
      this.repository.submit(submission)
    );

    if (token === this.auth.accessToken()) {
      await this.load();
    }

    return document;
  }

  async revise(
    revision: DocumentRevision
  ): Promise<TechnicalDocument> {
    if (!this.auth.isEngineer()) {
      throw new Error(
        'Only engineers can resubmit documents.'
      );
    }

    const token = this.auth.accessToken();

    const document = await firstValueFrom(
      this.repository.revise(revision)
    );

    if (token === this.auth.accessToken()) {
      await this.load();
    }

    return document;
  }

  async review(
    documentId: string,
    decision: ReviewDecision['decision'],
    remarks: string
  ): Promise<TechnicalDocument> {
    if (!this.auth.isManager()) {
      throw new Error(
        'Only managers can approve or reject documents.'
      );
    }

    const token = this.auth.accessToken();

    const document = await firstValueFrom(
      this.repository.review({
        documentId,
        decision,
        remarks
      })
    );

    if (token === this.auth.accessToken()) {
      await this.load();
    }

    return document;
  }

  async getFile(
    id: string,
    version?: number,
    download = false
  ): Promise<Blob> {
    return firstValueFrom(
      this.repository.getFile(
        id,
        version,
        download
      )
    );
  }

  clear(): void {
    this.requestId++;

    this.documentState.set([]);
    this.statisticsState.set({
      ...EMPTY_STATISTICS
    });

    this.loading.set(false);
    this.error.set(null);
  }
}