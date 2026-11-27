import { Component, output, signal } from '@angular/core';
import { Icon } from '../icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-file-upload',
  styleUrl: './file-upload.css',
  templateUrl: './file-upload.html',
})
export class FileUpload {
  readonly fileSelected = output<File | null>();

  readonly selectedFile = signal<File | null>(null);
  readonly error = signal('');
  readonly dragging = signal(false);

  readonly allowedExtensions = [
  'pdf',
  'png',
  'jpg',
  'jpeg'
];
readonly accept = '.pdf,.png,.jpg,.jpeg';

  readonly maxSize = 50 * 1024 * 1024;
  fileInput: any;

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.validateFile(file);
    }

    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);

    const file = event.dataTransfer?.files[0];

    if (file) {
      this.validateFile(file);
    }
  }

  removeFile(): void {
    this.selectedFile.set(null);
    this.error.set('');
    this.fileSelected.emit(null);
  }

  formatSize(bytes: number): string {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  private validateFile(file: File): void {
    const extension = file.name
      .split('.')
      .pop()
      ?.toLowerCase() ?? '';

    this.error.set('');

    if (!this.allowedExtensions.includes(extension)) {
      this.removeFile();
      this.error.set('Unsupported file format.');
      return;
    }

    if (file.size > this.maxSize) {
      this.removeFile();
      this.error.set('Maximum file size is 50 MB.');
      return;
    }

    this.selectedFile.set(file);
    this.fileSelected.emit(file);
  }
}
