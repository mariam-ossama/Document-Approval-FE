import { Component, HostListener, inject, input, output, signal } from '@angular/core';
import { DocumentPriority, TechnicalDocument, DocumentType, DOCUMENT_TYPES} from '../../../../core/models/document.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { DocumentStore } from '../../../../core/stores/document.store';
import { Icon } from '../../../../shared/components/icon/icon';
import { FileUpload } from '../../../../shared/components/file-upload/file-upload';

@Component({
  imports: [Icon, FileUpload, ReactiveFormsModule],
  selector: 'app-submission-modal',
  styleUrl: './submission-modal.css',
  templateUrl: './submission-modal.html',
})
export class SubmissionModal {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(DocumentStore);
  private readonly notifications = inject(NotificationService);

  readonly documentTypes = DOCUMENT_TYPES;

  readonly auth = inject(AuthService);

  readonly revision = input<TechnicalDocument | null>(null);

  readonly closed = output<void>();
  readonly completed = output<TechnicalDocument>();

  readonly selectedFile = signal<File | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');

  readonly priorities: DocumentPriority[] = [
    'Normal',
    'High',
    'Critical'
  ];
readonly submissionForm = this.fb.nonNullable.group({

  title: [
    '',
    [
      Validators.required,
      Validators.maxLength(200)
    ]
  ],

  description: [
    '',
    Validators.maxLength(2000)
  ],

  wellId: [''],

  type: this.fb.nonNullable.control<DocumentType>(
    'Geological Report',
    Validators.required
  ),

  priority: this.fb.nonNullable.control<DocumentPriority>(
    'Normal'
  ),

  notes: [
    '',
    Validators.maxLength(2000)
  ]
});


  setFile(file: File | null): void {
    this.selectedFile.set(file);
    this.error.set('');
  }

  @HostListener('document:keydown.escape')
  close(): void {
    if (!this.busy()) {
      this.closed.emit();
    }
  }

  async submit(): Promise<void> {
    if (this.busy()) {
      return;
    }

    this.error.set('');

    const file = this.selectedFile();
    const revision = this.revision();
    const user = this.auth.currentUser();

    if (!user || user.role !== 'Engineer') {
      this.error.set('Engineer access is required.');
      return;
    }

    if (!file) {
      this.error.set('Please select a technical document.');
      return;
    }

    if (!revision && this.submissionForm.invalid) {
      this.submissionForm.markAllAsTouched();
      return;
    }

    const values = this.submissionForm.getRawValue();

    if (!revision && !values.title.trim()) {
  this.error.set('Document title is required.');
  return;
}

    if (revision && !values.notes.trim()) {
      this.error.set('Please describe the corrections made.');
      return;
    }

    this.busy.set(true);

    try {
      let result: TechnicalDocument;

      if (revision) {
        result = await this.store.revise({
          documentId: revision.id,
          file,
          notes: values.notes.trim()
        });

        this.notifications.success(
          'Corrected version submitted successfully.'
        );
      } else {
        
result = await this.store.submit({
  title: values.title.trim(),
  description: values.description.trim(),
  wellId: values.wellId.trim(),
  department: user.department,
  type: values.type,
  priority: values.priority,
  file
});


        this.notifications.success(
          'Technical document submitted successfully.'
        );
      }

      this.completed.emit(result);

    } catch (error) {
      this.error.set(
        error instanceof Error
          ? error.message
          : 'Unable to submit the document.'
      );

    } finally {
      this.busy.set(false);
    }
  }
}
