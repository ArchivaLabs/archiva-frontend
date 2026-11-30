# Archiva Frontend

![Archiva Dashboard Preview](/public/dashboard-preview.png)

Archiva is a centralised meeting and document management system built for universities and organisations. This frontend gives teams a clean, modern interface to organise meetings, upload minutes and supporting files, preview documents in the browser, and search across the entire archive.

## Overview

Archiva helps universities and institutions stop losing important meeting records in scattered drives and email threads. It gives staff one place to create meeting records, attach documents, extract searchable text, and find decisions quickly. Teams sign in with their existing Microsoft accounts, so there is no new password to manage.

## System Architecture

```mermaid
flowchart LR
    User["User Browser"]
    Archiva["Archiva React App"]
    API["Backend API"]
    Auth["Microsoft Entra ID"]
    Storage["Blob Storage"]
    Database[("Database")]

    User --> Archiva
    Archiva --> Auth
    Archiva --> API
    API --> Database
    API --> Storage

    style User fill:#1e1b4b,stroke:#6366f1,stroke-width:2px,color:#fff
    style Archiva fill:#1e1b4b,stroke:#6366f1,stroke-width:2px,color:#fff
    style API fill:#2e1065,stroke:#8b5cf6,stroke-width:2px,color:#fff
    style Auth fill:#451a03,stroke:#f59e0b,stroke-width:2px,color:#fff
    style Storage fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#fff
    style Database fill:#0f172a,stroke:#3b82f6,stroke-width:2px,color:#fff
```

## Features

### Microsoft Authentication

Users sign in securely with their organisational Microsoft account. After login, the app syncs the user profile, resolves their workspace, and routes new users to onboarding.

```mermaid
sequenceDiagram
    actor User
    participant App
    participant Microsoft
    participant API
    participant Store

    User->>App: Click Sign in with Microsoft
    App->>Microsoft: Start login redirect
    Microsoft->>App: Return identity token
    App->>API: Sync user with backend
    API->>App: Return workspace and role
    App->>Store: Save session
    App->>User: Open dashboard or onboarding
```

### Meeting Management

Admins and staff can create meeting records with titles, dates, locations, descriptions, and tags. Records can be edited or deleted, and the list view supports grid and list layouts.

```mermaid
sequenceDiagram
    actor User
    participant App
    participant API
    participant Store

    User->>App: Open New Meeting form
    User->>App: Fill title, date, time, tags
    App->>App: Validate form
    App->>API: Create meeting
    API->>App: Return meeting record
    App->>Store: Invalidate meeting list
    App->>User: Show confirmation and close form
```

### Document Upload and Analysis

Upload PDF, DOCX, XLSX, or TXT files to a meeting. The backend extracts searchable text and generates a summary. Users can preview files in the browser, download originals, and admins can retry failed analysis.

```mermaid
sequenceDiagram
    actor User
    participant App
    participant API
    participant Store

    User->>App: Open Upload Document
    User->>App: Select file and description
    App->>App: Validate type and size
    App->>API: Upload file
    API->>App: Return document metadata
    App->>Store: Refresh meeting and dashboard
    App->>User: Show success

    User->>App: Open document preview
    App->>API: Fetch document blob
    App->>User: Render PDF, DOCX, XLSX, or TXT
```

### Search the Archive

Search across meetings and documents by title or content. Filter by record type, date range, and tags. Results highlight matching terms and link directly to the meeting or document page.

```mermaid
sequenceDiagram
    actor User
    participant App
    participant Store
    participant API

    User->>App: Type search query
    App->>Store: Debounce query
    App->>API: Search records
    API->>App: Return results and total
    App->>User: Render result cards
    User->>App: Apply filter or sort
    App->>API: Search again
    App->>User: Update results
```

## Google sign-in and guest mode

**Login as Guest** uses fictional records and keeps edits in memory. Refreshing, resetting, or leaving the demo discards guest edits and uploads.

To enable **Continue with Google**:

1. In Google Cloud, configure the consent screen and create a **Web application** OAuth client. While the app is in testing, add the Google accounts that will verify it as test users.
2. Set the authorized redirect URI to the frontend origin plus `/api/auth/google/callback`. Use `http://localhost:5173/api/auth/google/callback` locally and, if this is the canonical production origin, `https://archiva-app.xyz/api/auth/google/callback` in production. Open Archiva on that exact origin for sign-in.
3. Configure the backend AppHost and apply the Google session migration before deployment. Store the OAuth client secret in backend secret configuration.
4. Set `VITE_GOOGLE_SIGN_IN=true` and `VITE_API_BASE_URL` in each Vercel deployment environment, then rebuild. `VITE_API_BASE_URL` must be the backend origin without an `/api` suffix; Vercel uses it for the same-origin `/api` proxy, so Preview and Production can target their matching backends. Locally, Vite uses `VITE_API_BASE_URL` and defaults to `http://localhost:5150`.

See [Google's OAuth client and redirect URI setup](https://developers.google.com/identity/protocols/oauth2/web-server#creatingcred).
## Usage

Open the app in a browser and sign in with your Microsoft account. The first user in a new workspace will complete a short onboarding step to create the organisation.

After signing in, you will land on the Dashboard. From there you can:

- Browse recent meetings and open a record
- Click **New Meeting** to schedule a record
- Open a meeting to upload documents
- Use the Search page to find records across the archive
- Switch between light and dark themes from the top bar

### Previewing documents

When you open a document from a meeting page or search result, the app renders it directly in the browser:

- PDF files show page navigation and zoom controls
- DOCX files render as formatted documents
- XLSX files show spreadsheets with sheet tabs
- TXT files display as plain text

If a format cannot be previewed, the download button is always available.

### Sample dashboard view

![Archiva Login Screen](/public/login.png)

## API Documentation

The frontend communicates with a backend API over HTTPS. All authenticated requests include the active Microsoft account token through the configured Axios client.

### POST /api/auth/sync

**Description**: Resolves the signed-in Microsoft user against the backend and returns workspace membership.

**Request**: No body required. Token is sent via Authorization header.

**Response**:
```json
{
  "userId": "string",
  "organizationId": 1,
  "role": "Admin",
  "status": "existing",
  "displayName": "Jane Doe",
  "email": "jane@university.edu",
  "avatarUrl": "https://example.com/avatar.png",
  "organizationName": "University of Abuja",
  "organizationUrl": "https://example.com/logo.png"
}
```

**Errors**:
- 401: Invalid or missing authentication token
- 500: Backend failed to resolve user

### POST /api/organizations

**Description**: Creates a new organisation workspace for a first-time user.

**Request**:
```json
{
  "name": "University of Abuja",
  "logoUrl": "https://example.com/logo.png"
}
```

**Response**:
```json
{
  "organizationId": 1,
  "role": "Admin",
  "organizationName": "University of Abuja",
  "organizationUrl": "https://example.com/logo.png"
}
```

**Errors**:
- 400: Invalid organisation name or logo URL
- 401: User is not authenticated
- 409: Organisation already exists for this user

### GET /api/dashboard/stats

**Description**: Returns organisation-wide totals for meetings and documents.

**Response**:
```json
{
  "meetingCount": 42,
  "documentCount": 128,
  "meetingsAddedThisWeek": 3
}
```

**Errors**:
- 401: User is not authenticated
- 403: User does not belong to an organisation

### GET /api/meetings

**Description**: Lists meeting records with pagination.

**Query Parameters**:
- `page` (number, optional): Page number, defaults to 1
- `pageSize` (number, optional): Items per page, defaults to 10

**Response**:
```json
{
  "meetings": [
    {
      "id": 1,
      "title": "Senate Committee General Session",
      "meetingDate": "2026-10-15",
      "meetingTime": "10:00:00",
      "location": "Senate Hall",
      "description": "Quarterly committee meeting",
      "tags": ["Governance", "Senate"],
      "documentCount": 3,
      "createdBy": "Jane Doe",
      "createdByAvatar": "https://example.com/avatar.png",
      "canDelete": true
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5,
  "hasPreviousPage": false,
  "hasNextPage": true
}
```

**Errors**:
- 401: User is not authenticated

### GET /api/meetings/:id

**Description**: Returns the full details of a single meeting, including attached documents.

**Response**:
```json
{
  "id": 1,
  "title": "Senate Committee General Session",
  "meetingDate": "2026-10-15",
  "meetingTime": "10:00:00",
  "location": "Senate Hall",
  "description": "Quarterly committee meeting",
  "tags": ["Governance", "Senate"],
  "createdBy": "Jane Doe",
  "createdByAvatar": "https://example.com/avatar.png",
  "canDelete": true,
  "documents": [
    {
      "id": 1,
      "fileName": "minutes.pdf",
      "fileType": "PDF",
      "fileSizeInBytes": 102400,
      "blobUrl": "https://storage.example.com/documents/1",
      "uploadedBy": "Jane Doe",
      "created": "2026-10-15T12:00:00Z",
      "tags": []
    }
  ]
}
```

**Errors**:
- 401: User is not authenticated
- 403: User cannot access this meeting
- 404: Meeting not found

### POST /api/meetings

**Description**: Creates a new meeting record.

**Request**:
```json
{
  "title": "Senate Committee General Session",
  "description": "Quarterly committee meeting",
  "meetingDate": "2026-10-15",
  "meetingTime": "10:00:00",
  "utcOffsetMinutes": -60,
  "location": "Senate Hall",
  "tags": ["Governance", "Senate"]
}
```

**Response**:
```json
{
  "id": 1,
  "title": "Senate Committee General Session"
}
```

**Errors**:
- 400: Missing required fields or invalid date
- 401: User is not authenticated

### PUT /api/meetings/:id

**Description**: Updates an existing meeting record.

**Request**:
```json
{
  "title": "Updated Senate Meeting",
  "description": "Updated description",
  "meetingDate": "2026-10-16",
  "meetingTime": "11:00:00",
  "location": "Room 402",
  "tags": ["Governance"]
}
```

**Response**:
```json
{
  "id": 1,
  "title": "Updated Senate Meeting"
}
```

**Errors**:
- 400: Invalid fields
- 401: User is not authenticated
- 403: User cannot edit this meeting
- 404: Meeting not found

### DELETE /api/meetings/:id

**Description**: Deletes a meeting and all attached documents.

**Response**: `204 No Content`

**Errors**:
- 401: User is not authenticated
- 403: User does not have permission to delete
- 404: Meeting not found

### GET /api/documents/:id

**Description**: Returns document metadata, summary, and analysis status.

**Response**:
```json
{
  "id": 1,
  "fileName": "minutes.pdf",
  "fileType": "PDF",
  "fileSizeInBytes": 102400,
  "blobUrl": "https://storage.example.com/documents/1",
  "meetingId": 1,
  "meetingTitle": "Senate Committee General Session",
  "meetingDate": "2026-10-15",
  "created": "2026-10-15T12:00:00Z",
  "uploadedBy": "Jane Doe",
  "tags": [],
  "summary": "A brief summary of the meeting minutes.",
  "description": "Official minutes",
  "analysisStatus": "Completed"
}
```

**Errors**:
- 401: User is not authenticated
- 403: User cannot access this document
- 404: Document not found

### GET /api/documents/:id/content

**Description**: Downloads the raw file content as an ArrayBuffer for in-browser preview.

**Response**: Binary file content

**Errors**:
- 401: User is not authenticated
- 403: User cannot access this document
- 404: Document not found

### POST /api/meetings/:meetingId/documents

**Description**: Uploads a document and attaches it to a meeting.

**Request**: `multipart/form-data`
- `file` (required): PDF, DOCX, XLSX, or TXT file up to 10 MB
- `description` (optional): Short description of the document

**Response**:
```json
{
  "id": 1,
  "fileName": "minutes.pdf",
  "fileType": "PDF",
  "fileSizeInBytes": 102400,
  "blobUrl": "https://storage.example.com/documents/1"
}
```

**Errors**:
- 400: Invalid file type or size
- 401: User is not authenticated
- 403: User cannot upload to this meeting
- 404: Meeting not found

### POST /api/documents/:id/analysis/retry

**Description**: Requeues document text extraction or summary generation. Admin-only.

**Request**: Empty body

**Response**: `204 No Content`

**Errors**:
- 400: Document is not in a retryable state
- 401: User is not authenticated
- 403: User is not an admin
- 404: Document not found

### GET /api/search/filter-options

**Description**: Returns available tags and filter values for the search page.

**Response**:
```json
{
  "tags": ["Governance", "Senate", "Finance"]
}
```

**Errors**:
- 401: User is not authenticated

### POST /api/search

**Description**: Searches meetings and documents with filters and sorting.

**Request**:
```json
{
  "searchTerm": "budget approval",
  "page": 1,
  "pageSize": 10,
  "sortBy": "relevance",
  "includeMeetings": true,
  "includeDocuments": true,
  "searchTitles": true,
  "searchContent": true,
  "dateFrom": null,
  "dateTo": null,
  "tags": ["Finance"]
}
```

**Response**:
```json
{
  "results": [
    {
      "id": "1",
      "type": "document",
      "title": "minutes.pdf",
      "snippet": "...budget approval for the new faculty building...",
      "meetingDate": "2026-10-15",
      "source": "Senate Committee General Session",
      "tags": ["Finance"],
      "fileType": "PDF",
      "meetingId": "1"
    }
  ],
  "totalCount": 5,
  "page": 1,
  "pageSize": 10
}
```

**Errors**:
- 400: Invalid search parameters
- 401: User is not authenticated

## Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
VITE_API_BASE_URL=https://api.archiva.example.com
VITE_MSAL_CLIENT_ID=your-microsoft-app-client-id
VITE_MSAL_AUTHORITY=https://login.microsoftonline.com/your-tenant-id
VITE_MSAL_REDIRECT_URI=https://archiva-alpha.vercel.app/
```

## Technologies Used

| Technology | Purpose |
|---|---|
| [React](https://react.dev/) | UI library |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe JavaScript |
| [Vite](https://vitejs.dev/) | Build tooling and dev server |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com/) | Accessible component primitives |
| [TanStack Query](https://tanstack.com/query/latest) | Server state and caching |
| [Zustand](https://zustand-demo.pmnd.rs/) | Client state management |
| [React Router](https://reactrouter.com/) | Client-side routing |
| [Microsoft MSAL](https://github.com/AzureAD/microsoft-authentication-library-for-js) | Microsoft authentication |
| [pdfjs-dist](https://github.com/mozilla/pdf.js) | PDF rendering |
| [docx-preview](https://github.com/VolodymyrBaydalka/docx-preview) | DOCX rendering |
| [SheetJS](https://sheetjs.com/) | XLSX parsing |
| [Axios](https://axios-http.com/) | HTTP client |

## Contributing

Contributions are welcome. If you would like to improve the UI, add new features, or fix bugs, please open an issue first to discuss the change. Keep pull requests focused, well-tested, and consistent with the existing code style.

## Author

- LinkedIn: [https://linkedin.com/in/lancer18](https://linkedin.com/in/lancer18)
- X (Twitter): [https://x.com/Lansa_18](https://x.com/Lansa_18)

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://dokugen.samueltuoyo.com)
