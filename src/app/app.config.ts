import {
  ApplicationConfig,
  inject,
  provideAppInitializer
} from '@angular/core';

import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling
} from '@angular/router';

import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { routes } from './app.routes';

import {
  AuthService
} from './core/services/auth.service';

import {
  authInterceptor
} from './core/interceptors/auth.interceptor';

import {
  DOCUMENT_REPOSITORY
} from './core/repositories/document.repository';

import {
  HttpDocumentRepository
} from './core/repositories/http-document.repository';

export const appConfig: ApplicationConfig = {
  providers: [

    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'enabled'
      })
    ),

    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    {
      provide: DOCUMENT_REPOSITORY,
      useClass: HttpDocumentRepository
    },

    provideAppInitializer(() =>
      inject(AuthService).restoreSession()
    )
  ]
};