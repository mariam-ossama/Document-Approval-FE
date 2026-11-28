
import {
  Component,
  effect,
  inject,
  input,
  output,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  TechnicalDocument,
  DocumentType,
  DOCUMENT_TYPES
} from '../../../../core/models/document.model';

import {
  Department,
  DEPARTMENTS
} from '../../../../core/models/user.model';

import {
  AuthService
} from '../../../../core/services/auth.service';

import {
  DocumentStore
} from '../../../../core/stores/document.store';

import {
  NotificationService
} from '../../../../core/services/notification.service';

import {
  getApiErrorMessage
} from '../../../../core/utils/api-error.utils';

import {
  FileUpload
} from '../../../../shared/components/file-upload/file-upload';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-submission-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FileUpload,
    Icon
  ],
  templateUrl: './submission-modal.html',
  styleUrl: './submission-modal.css'
})
export class SubmissionModal {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly store = inject(DocumentStore);
  private readonly notification = inject(NotificationService);

  readonly revision =
    input<TechnicalDocument | null>(null);

  readonly closed = output<void>();

  readonly completed =
    output<TechnicalDocument>();

  readonly selectedFile = signal<File | null>(null);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly documentTypes = DOCUMENT_TYPES;
  readonly departments = DEPARTMENTS;

  readonly form = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(250)
      ]
    ],

    description: [
      '',
      Validators.maxLength(2000)
    ],

    department: this.fb.nonNullable.control<Department>(
      'Exploration',
      Validators.required
    ),

    type: this.fb.nonNullable.control<DocumentType>(
      'Geological Report',
      Validators.required
    ),

    notes: [
      '',
      Validators.maxLength(1000)
    ]
  });

  constructor() {
    effect(() => {
      const document = this.revision();
      const user = this.auth.currentUser();

      this.form.reset({
        title: document?.title ?? '',
        description: document?.description ?? '',
        department:
          document?.department ??
          user?.department ??
          'Exploration',
        type: document?.type ?? 'Geological Report',
        notes: ''
      });

      this.selectedFile.set(null);
      this.error.set(null);
    });
  }

  setFile(file: File | null): void {
    this.selectedFile.set(file);
    this.error.set(null);
  }

  close(): void {
    if (!this.busy()) {
      this.closed.emit();
    }
  }

  async submit(): Promise<void> {
    if (this.busy()) {
      return;
    }

    const file = this.selectedFile();

    if (!file) {
      this.error.set('Please select a document file.');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();
    const revision = this.revision();

    this.busy.set(true);
    this.error.set(null);

    try {
      let document: TechnicalDocument;

      if (revision) {
        document = await this.store.revise({
          documentId: revision.id,
          file,
          notes: values.notes.trim()
        });

        this.notification.success(
          'Document resubmitted successfully.'
        );
      } else {
        document = await this.store.submit({
          title: values.title.trim(),
          description: values.description.trim(),
          department: values.department,
          type: values.type,
          file
        });

        this.notification.success(
          'Document submitted successfully.'
        );
      }

      this.completed.emit(document);
    } catch (error) {
      this.error.set(
        getApiErrorMessage(error)
      );
    } finally {
      this.busy.set(false);
    }
  }
}
