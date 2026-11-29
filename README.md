# GeoEnergy — Document Approval Frontend

Angular application for engineers to submit technical documents and managers to review them. Uses the ASP.NET Core Document Approval API and SQL Server data instead of an in-memory repository.

## Prerequisites

- Node.js and npm compatible with the Angular version in `package.json`. For Angular 21, Node.js 22.12+ within the supported 22.x range is a suitable choice. Check `node -v`, `npm -v` and `npx ng version`.
- Git (optional for cloning) and a modern browser.
- Running DocumentApproval.API backend, configured SQL Server database and seeded users. Follow the backend README first.

## Dependencies

Install from the committed `package.json` and lockfile. Do not upgrade Angular packages independently.

| Dependency | Purpose |
|---|---|
| @angular/core, @angular/common, @angular/platform-browser | Angular runtime and HTTP client |
| @angular/router | Navigation and route guards |
| @angular/forms | Reactive login/submission forms and review inputs |
| rxjs | HTTP observables and asynchronous integration |
| @angular/cli, Angular build tooling, TypeScript | Development and compilation |
| tailwindcss, @tailwindcss/postcss, postcss | Styling and Tailwind CSS processing |

Exact versions and any additional dependencies are defined in `package.json` and `package-lock.json`. Cookie handling uses the browser API and does not require ngx-cookie-service. Inter, Work Sans and Material Symbols are loaded from Google Fonts if configured in `index.html` or styles; internet access is needed for those external assets unless bundled locally.

## Installation

Open a terminal in the Angular project directory (the directory containing `angular.json` and `package.json`).

```bash
npm ci
```

If no package-lock.json is supplied, use `npm install` instead and commit the generated lockfile. Prefer the local Angular CLI (`npx ng`) rather than requiring a global installation.

## Configure backend integration

Start the backend and copy the actual HTTPS address printed by its console. Edit `src/environmemts/environment.ts` (the existing project uses this folder spelling):

```typescript
export const environment = {
  apiBaseUrl: 'https://localhost:7001/api'
};
```

The port above is an example; replace it with the actual backend port. Preserve any additional environment properties required by the project. Check production environment replacements in `angular.json` if configured. Do not put JWT signing keys or database credentials in frontend configuration.

The backend CORS policy must permit `http://localhost:4200`. Trust the backend development HTTPS certificate using `dotnet dev-certs https --trust` on the backend machine. The application uses HttpDocumentRepository through DOCUMENT_REPOSITORY; obsolete dummy data and MemoryDocumentRepository should not be registered.

## Run and build

```bash
npx ng serve -o
```

Open http://localhost:4200. Keep the API running in a separate terminal.

```bash
npx tsc --noEmit -p tsconfig.app.json
npx ng build
```

Build output is written to the directory configured in `angular.json` (normally `dist/`). For deployment, serve the generated browser output and configure SPA fallback to index.html for Angular routes. Configure HTTPS, the deployed API URL and the backend's allowed origin. Use `npx ng test` if a test target is configured; the manual checklist covers integration behavior and is not evidence of automated test coverage.

## Demo credentials

| Username | Password (default) | Role | Default landing page |
|---|---|---|---|
| ahmed | default123 | Engineer | Documents Dashboard |
| sara | default123 | Engineer | Documents Dashboard |
| mona | default123 | Manager | Pending Approvals |

Passwords must match the backend seed configuration. There is no public registration flow.

## Application structure

```text
src/app/
  core/
    models/          User and document interfaces
    services/        Authentication, cookies, notifications
    guards/          Authentication and role-based routing
    interceptors/    JWT Bearer HTTP interceptor
    repositories/    API repository and injection token
    stores/          Reactive document state and statistics
    utils/           JWT and API error helpers
  layout/            Header, sidebar, breadcrumb and main layout
  shared/components/ Reusable icons, cards, badges, upload and timeline
  features/
    auth/            Login
    documents/       Dashboard, submission modal, details and revisions
    approvals/       Manager queue, preview and review actions
    audit/           History workspace
  app.config.ts      Providers and session initialization
  app.routes.ts      Route definitions
src/styles.css       Global Tailwind theme and reusable styles
```

## Routes and workflow

| Route | Access |
|---|---|
| /login | Guest |
| /documents-dashboard | Engineer and Manager |
| /submit-document | Engineer |
| /pending-approvals | Manager |
| /audit-and-history | Authenticated, if retained in current routes |

Engineers see their own documents, upload PDF or supported images up to 50 MiB, view status and feedback, and resubmit rejected documents. Managers see all submissions and review pending documents. Rejection requires a comment; approval comments are optional. Corrected versions return to Pending Approval. Previous attachments and audit events remain accessible to authorized users.

## Authentication and API integration

AuthService calls POST /api/auth/login and stores the returned JWT in `geoenergy_access_token`. The interceptor attaches `Authorization: Bearer <token>` to requests targeting the configured API, excluding login. Application initialization restores an unexpired cookie and validates the session with GET /api/auth/me. Guards redirect guests to login and authenticated users to their role-specific landing page. Logout or invalid/expired tokens clear the session. Remember Me makes the cookie persistent until JWT expiry; otherwise a session cookie is used (browser restoration behavior varies). The default backend token lifetime is 60 minutes. No automatic refresh-token flow is assumed.

The cookie is JavaScript-accessible, not HttpOnly. It uses SameSite=Lax and Secure when the frontend is HTTPS. This is a development implementation; production should consider server-managed HttpOnly cookies with CSRF protection or another hardened token architecture. Frontend guards improve UX but backend authorization is the security boundary.

The repository calls `/api/documents`, `/api/documents/{id}`, `/api/documents/statistics`, `/api/documents/{id}/review`, `/api/documents/{id}/resubmit`, `/api/documents/{id}/file` and `/api/documents/{id}/history`. Uploads use FormData; do not set multipart Content-Type manually. Map human-readable document type/status labels to backend enum request values (e.g. Geological Report → GeologicalReport, Pending Approval → PendingApproval). Protected previews/downloads use authenticated HttpClient blob requests rather than unauthenticated direct iframe URLs. Release object URLs when no longer needed.

## Styling

Tailwind CSS with the existing GeoEnergy theme: navy #0e1c2f, secondary blue #426086, pale surface #e7eeff, accent orange #da5e15 and error #ba1a1a. Shared form controls, panels and buttons preserve consistency. Login uses a centered responsive card; dashboard and review layouts adapt to available width.

## Manual testing

1. Sign in as Ahmed, verify only his documents appear and the table is not duplicated.
2. Refresh; verify the valid session remains and `/api/auth/me` succeeds.
3. Submit a PDF, check modal padding and Pending Approval status.
4. Logout, sign in as Mona, select the new document and reject it with a comment.
5. Sign in as Ahmed, read feedback, resubmit a corrected version.
6. Sign in as Mona, preview both versions and approve the new version.
7. Verify Ahmed sees Approved, version 2 and four audit events.
8. Verify Sara cannot see Ahmed's documents; engineer cannot open manager route.
9. Test invalid credentials, expired/tampered cookies, file validation, search/filtering, downloads, mobile layout and API outage/retry.
10. Inspect browser Network requests and console; verify no unexpected errors.

## Troubleshooting

- API requests fail: verify backend is running, correct base URL (including /api), CORS and trusted HTTPS certificate.
- 401: log in again; inspect cookie and Authorization header in Developer Tools without sharing token values.
- 403: verify role and ownership. Manager review actions appear in Pending Approvals for pending documents only.
- Empty or stale dashboard: check API response and store reload after login/review/submission; ensure prior account state is cleared.
- Preview fails: check authenticated blob response, file content type and object URL lifecycle.
- Compilation errors: run npm ci and npx ng build; check component imports and remove references to obsolete mock fields such as gate, slaHours, priority and wellId.
- Missing icons/fonts: check Google Fonts access and Material Symbols stylesheet.

## Verification note

This guide describes the integration and proposed fixes. Verify the exact Angular/Node compatibility, dependency versions, environment files, routes and behavior against the committed project. The local project was not built or tested as part of preparing this README.
