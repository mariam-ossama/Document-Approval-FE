import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SubmissionModal } from '../../components/submission-modal/submission-modal';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  imports: [SubmissionModal, Icon],
  selector: 'app-submit-document',
  styleUrl: './submit-document.css',
  templateUrl: './submit-document.html',
})
export class SubmitDocument {
  private readonly router = inject(Router);

  readonly modalOpen = signal(true);

  goToDashboard(): void {
    this.modalOpen.set(false);

    void this.router.navigateByUrl('/documents-dashboard');
  }
}
