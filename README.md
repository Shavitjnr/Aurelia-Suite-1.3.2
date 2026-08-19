# Aurelia Suite 1.3.2

A client-side React and Vite content-management suite for drafting, scheduling, publishing, and reviewing social content. It combines JWT-style authentication, role-based access control, a content calendar, media validation, draft auto-save, and a performance benchmark view.

> **Demo security notice:** Authentication uses hard-coded mock users in the browser. The credentials below are for local demonstrations only. Do not use them as production credentials or deploy this authentication model without replacing it with a secure backend.

## Features

- JWT-style login tokens created and decoded in the browser using Base64URL-safe encoding.
- Admin, Editor, and Viewer roles with different route and content permissions.
- Optional token persistence in `localStorage` or `sessionStorage`.
- Dashboard with user details, token claims, storage controls, and permission summary.
- Draft editor with status filters, search, ownership checks, platform targeting, and publishing controls.
- Debounced 1.5-second draft auto-save to browser storage.
- Platform character-limit and attachment validation for Facebook, Twitter/X, LinkedIn, Instagram, Medium, and Dev.to.
- Month, week, and day calendar views with drag-and-drop scheduling for permitted posts.
- Admin governance panel with user and security information.
- Performance analyzer with generated sample events and filtering benchmarks.

## Technology and Requirements

- React 18, TypeScript 5, Vite 6, React Router 6, and `lucide-react`.
- Node.js 18 or newer and npm 9 or newer.
- No backend, database, external API, or environment variable is required for the current demo.

## Installation and Commands

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Vite is configured to open the browser automatically.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Run TypeScript checks and create `dist/` |
| `npm run lint` | Run ESLint with warnings treated as errors |
| `npm run preview` | Serve the production build locally |

## Demo Accounts

Use the quick-login buttons on `/login`, or enter these credentials manually:

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| Admin | `admin@system.com` | `admin123` | Dashboard, calendar, editor moderation, and admin panel. Can delete all posts, but cannot create, edit, publish, or schedule. |
| Editor | `editor@system.com` | `editor123` | Dashboard, calendar, and editor. Can create, edit, auto-save, publish, and schedule owned posts only. |
| Viewer | `viewer@system.com` | `viewer123` | Dashboard and read-only calendar access. Cannot create, edit, publish, schedule, delete, or manage users. |

### Demo password shortcuts

The preset accounts also accept `123456` or `password` in the current mock login implementation. Quick-login buttons bypass the password field and create a token directly.

Any non-empty custom email can create a local demo account. Emails containing `admin` receive Admin, emails containing `viewer` receive Viewer, and other custom emails receive Editor. This permissive behavior is for classroom/demo use only.

## Routes

| Route | Authentication | Description |
| --- | --- | --- |
| `/login` | Public | Login form, storage selection, and quick-login buttons |
| `/dashboard` | Authenticated | Overview, identity, JWT claims, and permissions |
| `/calendar` | Authenticated | Content calendar with role-dependent actions |
| `/editor` | Admin or Editor | Draft repository; Admin is limited to moderation |
| `/admin` | Admin only | Governance, role, and security administration view |
| `/403` | Public | Unauthorized access page |

Unauthenticated users go to `/login`; authenticated users without a required role go to `/403`; unknown routes redirect to `/dashboard`.

## Role Permissions

| Capability | Admin | Editor | Viewer |
| --- | --- | --- | --- |
| View dashboard and calendar | Yes | Yes | Yes, read-only |
| Open editor route | Yes | Yes | No |
| Create drafts | No | Yes | No |
| Edit own drafts | No | Yes | No |
| Edit other users' drafts | No | No | No |
| Publish drafts | No | Yes | No |
| Schedule posts | No | Yes, own posts | No |
| Delete drafts | Yes, all posts | No | No |
| Manage users and view security audit | Yes | No | No |

## Content and Media Limits

| Platform | Characters | Allowed media | Maximum files |
| --- | ---: | --- | ---: |
| Facebook | 5,000 | Images and videos | 10 |
| Twitter/X | 280 | Images and videos | 4 |
| LinkedIn | 3,000 | Images and videos | 9 |
| Instagram | 2,200 | Images and videos | 10 |
| Medium | 10,000 | Images and videos | 20 |
| Dev.to | 8,000 | Images only | 8 |

Validation reports content-length, file-count, and unsupported-media errors for selected platforms.

## Data and Authentication Behavior

- Preset users and passwords are defined in `src/api/authService.ts`.
- Tokens are generated locally and expire after 120 seconds.
- The selected storage mode controls token persistence.
- Logout removes the token from both browser storage locations.
- Draft data is stored in browser `localStorage` by `DraftContext`.
- Clearing site data can remove the local session and drafts.

## Project Structure

```text
src/
├── api/              Mock authentication and Axios configuration
├── components/       Calendar, draft, JWT, performance, and RBAC UI
├── contexts/         Authentication, drafts, and performance state
├── pages/            Login, dashboard, calendar, editor, and admin screens
├── routes/           Route definitions, guards, and role permissions
├── types/            TypeScript domain types
└── utils/            JWT, storage, media, and performance helpers
```

`Viva_Questions_30.html` contains viva and review questions about the implementation. `package-lock.json` records reproducible npm dependency versions.

## Production Considerations

This is an educational frontend demo. Before production deployment, replace mock authentication with a backend, hash and validate passwords server-side, enforce authorization on the server, add a real database, validate uploads server-side, configure deployment-time environment variables, and remove demo credentials and email-based role inference.

## License

No license is currently declared in `package.json`.
