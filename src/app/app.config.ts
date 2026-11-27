
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection
} from '@angular/core';

import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling
} from '@angular/router';

import {
  provideHttpClient,
  withInterceptorsFromDi
} from '@angular/common/http';

import { routes } from './app.routes';

import {
  DOCUMENT_REPOSITORY
} from './core/repositories/document.repository';

import {
  MemoryDocumentRepository
} from './core/repositories/memory-document.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideZonelessChangeDetection(),

    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top'
      })
    ),

    provideHttpClient(
      withInterceptorsFromDi()
    ),

    {
      provide: DOCUMENT_REPOSITORY,
      useClass: MemoryDocumentRepository
    }
  ]
};