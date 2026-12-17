# Tamil Selvan M — Research Faculty Portfolio

A full-stack MERN academic portfolio with a public research website and a private faculty administration console.

## Features included

### Public portfolio — no visitor login
- Home page with profile introduction and research metrics.
- About page with research interests, education, experience and academic profile links.
- One **Research Papers** navigation group with an all-research overview and category pages for Publications, Patents, Funded Projects, Conferences and Reviewer Activities. Overview content is fetched from published research records maintained in the faculty dashboard.
- Student Projects gallery with image support.
- Public contact form and admin inbox.
- Responsive layout for desktop, tablet and mobile.
- Certificates are never listed on the public website and are excluded from public document APIs.

### Private faculty console
- Entry at `/faculty-access`; no public admin link is shown in the main navigation.
- Google Identity Services sign-in. The server validates the Google ID token and checks the email against `ADMIN_EMAILS`.
- The application then enforces its own TOTP 2FA using an authenticator app.
- First-time QR enrollment and one-time recovery codes.
- Authenticated admin routes for profile, all research sections, student projects, documents, certificates, email pipeline, contact messages and security.
- Admin create, edit, publish/unpublish and delete operations for content records.
- Profile editor for biography, metrics, education, work history, research interests and external research-profile links.
- Image upload for conference and student-project records.
- PDF upload, replacement (via document edit API), metadata management and deletion.
- Email certificate PDFs as attachments through Resend, with sent/failed history.
- Administrator audit log for key actions.

### PDF access modes
Every PDF is uploaded to private storage. The backend creates a separate one-page PDF preview from page one of the original.

- **Full PDF:** public visitors can view the complete PDF. Download is a separate admin-controlled option.
- **First-page preview:** public visitors only receive a URL for the generated one-page PDF. The original is never returned by the public API.
- Changing access mode is an admin operation. Certificates are always private and cannot be published.

The public viewer uses the browser PDF viewer through an iframe. Hiding a download button is not DRM: a person who is allowed to view a complete PDF may still save, print or capture it using browser capabilities. Do not publish licensed/copyright-restricted full text unless the faculty member has permission.

## Project structure

```text
research-faculty-portfolio/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB, Cloudinary and session setup
│   │   ├── controllers/     # API controllers
│   │   ├── middleware/      # Auth, request-origin and error handling
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # REST API routes
│   │   ├── scripts/         # Profile seed script
│   │   ├── services/        # Private file storage and email delivery
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   └── pages/           # Public and admin pages
│   ├── .env.example
│   └── package.json
├── docs/
└── README.md
```

## Requirements

- Node.js 22.15+ (Node 22 LTS recommended; Node 26.13.1 is also within the declared engine range)
- npm
- MongoDB local server or MongoDB Atlas database
- Google Cloud project and a Google OAuth 2.0 Web client ID
- Cloudinary account for persistent file storage in production (local private storage is provided for development)
- Resend API key and verified sender domain if certificate email sending is required

## Windows compatibility and safer frontend toolchain

The frontend uses **Webpack + Babel**. This avoids the Vite/Rollup native `.node` package that was blocked by the Windows Application Control policy on the original setup. The frontend build does not use Rollup, esbuild or SWC. The development server binds to `127.0.0.1` only, so it is not exposed to other devices on the local network.

The project pins direct dependency versions and npm is configured not to install optional platform-specific packages. No project can override an organization-managed Windows Application Control policy. If Windows blocks another dependency, do not disable Smart App Control or your organization's security policy; ask the device administrator to review the exact file and publisher.

Use Node.js **22.15 or newer**. Your installed Node.js 26.13.1 satisfies the package engine requirement.

### Recommended Windows commands (PowerShell)

Open PowerShell in the project root (`research-faculty-portfolio`):

```powershell
# Remove old installed packages from the previous archive
Remove-Item -Recurse -Force .\frontend\node_modules -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .\backend\node_modules -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .\node_modules -ErrorAction SilentlyContinue

# Install clean dependencies
npm install
npm run install:all

# Start Express and Webpack development server
npm run dev
```

The frontend is available at `http://127.0.0.1:5173` (or `http://localhost:5173`); Express is at `http://127.0.0.1:5000`. Both development servers bind to loopback only. When starting only the frontend from its folder, run `npm run dev`; it proxies `/api` and `/media` requests to the backend on port 5000.

## 1. Install dependencies

From the project root (the `.npmrc` files disable optional packages, including optional platform-specific binaries; the app does not use Rollup, esbuild or SWC):

```bash
npm install
npm run install:all
```

After installation, you can review dependency advisories with `npm audit` from the root and from each package directory. Review any suggested changes before applying them; do not blindly force major-version upgrades.

If you prefer, install separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## 2. Configure the backend

Copy `backend/.env.example` to `backend/.env` and fill the values.

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
COOKIE_SAME_SITE=lax
MONGODB_URI=mongodb://127.0.0.1:27017/research_faculty_portfolio
SESSION_SECRET=use_a_long_random_secret_at_least_32_characters
GOOGLE_CLIENT_ID=your_google_web_client_id.apps.googleusercontent.com
ADMIN_EMAILS=the-faculty-google-account@gmail.com
TOTP_ENCRYPTION_KEY=64_hex_characters_from_random_32_bytes
STORAGE_PROVIDER=local
LOCAL_UPLOAD_DIR=./uploads
```

Generate the session secret and TOTP encryption key using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use the second command's 64-character output for `TOTP_ENCRYPTION_KEY`. Keep both secrets private. Do not commit `.env` files.

### Google sign-in setup

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create/select a project and configure the OAuth consent screen / Google Auth Platform.
3. Create an OAuth Client ID of type **Web application**.
4. Add both `http://localhost:5173` and `http://127.0.0.1:5173` to Authorized JavaScript origins for local development.
5. Add the production website origin after purchasing/configuring the domain.
6. Copy the Web client ID into both backend `GOOGLE_CLIENT_ID` and frontend `REACT_APP_GOOGLE_CLIENT_ID`.
7. Set `ADMIN_EMAILS` to the Google account(s) that are explicitly allowed to administer the site. Do not add a public sign-up route.

This project uses Google Identity Services credential responses and verifies the ID token on the Express server. It does not use a client-side email value as proof of identity. Reference: [Google server-side ID token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

### MongoDB setup

- Local: install and start MongoDB Community Server, then use the local URI shown above.
- Atlas: create a cluster, database user and network access rule; paste the connection string into `MONGODB_URI`.

Seed the starter faculty profile once:

```bash
cd backend
npm run seed
```

The seed uses the latest uploaded postdoctoral CV's headline metrics and the experience timeline shown there. **Verify the figures, current institution, employment dates and research-profile links with the faculty member before publishing.** Earlier uploaded files contain different counts and dates. The seed intentionally does not import the recruitment form's private address, date of birth or family details.

## 3. Configure the frontend

Copy `frontend/.env.example` to `frontend/.env`:

```env
REACT_APP_API_URL=/api
REACT_APP_GOOGLE_CLIENT_ID=your_google_web_client_id.apps.googleusercontent.com
```

The Google client ID must match the backend client ID. Webpack injects these two frontend values at build time. Do not put Google client secrets in the frontend; only the OAuth Web client ID belongs here.

## 4. Run locally

Open two terminals, or use the root script:

```bash
# from project root
npm run dev
```

- Public website: http://127.0.0.1:5173 (or http://localhost:5173)
- Faculty login: http://localhost:5173/faculty-access
- Backend health: http://localhost:5000/api/health

The first authorized Google sign-in starts the TOTP enrollment flow. The faculty member scans the QR code using an authenticator app, enters the six-digit code, and saves the recovery codes. Later sign-ins require both Google authentication and the app's TOTP verification.

## 5. File storage

### Local development

Set `STORAGE_PROVIDER=local`. PDFs are stored under `backend/uploads/private` and public images under `backend/uploads/public`. The private directory is never mounted as a static route. Local uploads are not a suitable persistent store on most ephemeral production hosting plans.

### Cloudinary production storage

Set these backend variables:

```env
STORAGE_PROVIDER=cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

PDF originals and first-page preview PDFs are uploaded with Cloudinary's `private` delivery type. The API creates a time-limited signed private-download URL only after checking the MongoDB record and its public/admin permission. Images are uploaded as normal image assets and can be referenced from public portfolio cards.

**Cloudinary account setting:** Cloudinary free accounts can block PDF/ZIP delivery by default. In the Cloudinary Console, open **Settings → Security** and enable **Allow delivery of PDF and ZIP files** before testing PDF viewing. The exact setting can vary with account configuration. See [Cloudinary PDF delivery guidance](https://cloudinary.com/documentation/create_pdf_files_from_images) and [media access control](https://cloudinary.com/documentation/control_access_to_media).

Cloudinary raw resources keep their file extension in the public ID. The Node SDK's `private_download_url` supports raw resources, a `type` and an `expires_at` timestamp. Cloudinary notes that time-limited private-download URLs are delivered through its authenticated API and can use more bandwidth than normal CDN delivery, so monitor usage against your plan. See [Cloudinary upload API](https://cloudinary.com/documentation/image_upload_api_reference).

## 6. Certificate email pipeline

Add to `backend/.env`:

```env
RESEND_API_KEY=re_...
EMAIL_FROM=Research Portfolio <certificates@your-verified-domain.com>
```

Verify the sender domain in Resend before production sending. Upload a PDF in **Certificates (Private)**, then use **Email Pipeline** to select the certificate and send it to a recipient. The PDF is attached to the message. Every send attempt is written to the email history with sent/failed status.

Reference: [Resend Node.js guide](https://resend.com/nodejs/).

## 7. API overview

### Public APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/profile/public` | Public faculty profile |
| GET | `/api/content/public/:section` | Published records for a research section |
| GET | `/api/documents/public` | Published non-certificate PDFs only |
| GET | `/api/documents/public/:id/view` | Full PDF or page-one preview according to admin setting |
| GET | `/api/documents/public/:id/download` | Download only if full mode and download enabled |
| POST | `/api/contact` | Submit public contact enquiry |

### Admin APIs (require Google + TOTP authenticated session)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/auth/me` | Current admin session |
| POST | `/api/auth/google` | Verify Google credential and begin 2FA |
| POST | `/api/auth/2fa/setup` | Start TOTP enrollment |
| POST | `/api/auth/2fa/setup/confirm` | Confirm TOTP enrollment |
| POST | `/api/auth/2fa/verify` | Verify TOTP or recovery code |
| POST | `/api/auth/logout` | Sign out |
| GET/PUT | `/api/profile/admin` | Read/update faculty profile |
| GET/POST | `/api/content/admin/:section` | List/create research content |
| PATCH/DELETE | `/api/content/admin/:section/:id` | Update/delete content |
| GET/POST/PATCH/DELETE | `/api/documents/admin` | Manage private PDFs (see route file for parameterized operations) |
| POST | `/api/media/admin/images` | Upload public image |
| GET | `/api/contact/admin` | Read contact messages |
| POST | `/api/admin/email/send-certificate` | Send a private certificate PDF |
| GET | `/api/admin/email/logs` | Email history |
| GET | `/api/admin/dashboard/summary` | Admin summary and audit activity |

The exact parameterized document endpoints are visible in `backend/src/routes/documentRoutes.js`.

## 8. Deployment notes

Recommended deployment:
- Frontend: Vercel (root directory `frontend`, build command `npm run build`, output `dist`).
- Backend: Render or another Node.js host (root directory `backend`, start command `npm start`).
- Database: MongoDB Atlas.
- File storage: Cloudinary.

For production, it is best to serve the frontend at `https://yourdomain.com` and the API at `https://api.yourdomain.com` so browser cookies are same-site. Point `FRONTEND_URL` to the exact website origin and `REACT_APP_API_URL` to `https://api.yourdomain.com/api`. Use HTTPS everywhere and set `NODE_ENV=production`.

If the frontend and API must be on entirely different registrable domains (for example, default Vercel and Render hostnames), browser third-party-cookie restrictions can interfere with session cookies. Prefer a custom API subdomain or a same-site reverse proxy. Do not weaken admin authentication to work around cookie configuration.

Production environment must also set:
- `COOKIE_SAME_SITE=lax` for same-site custom domains.
- `SESSION_SECRET` and `TOTP_ENCRYPTION_KEY` to unique production secrets.
- `ADMIN_EMAILS` to the approved account list.
- `STORAGE_PROVIDER=cloudinary` and all Cloudinary credentials.
- Resend variables if certificate email is required.

## 9. Important content and privacy checklist before launch

- Confirm all research statistics against current Scopus / Web of Science / ORCID / patent records and add an update date.
- Confirm the latest appointment and employment timeline. The uploaded CVs contain differences.
- Add official DOI/publisher links for publications and only distribute PDFs where reuse is permitted.
- Check every patent's application number and granted/published/pending state.
- Confirm the faculty member's role in each student project and obtain permission for student names and photographs.
- Do not publish personal recruitment information, home address, date of birth, family information or private certificates.
- Certificates remain private even if someone manually requests a public document route; the public document query explicitly excludes the certificate category.
- Make a backup plan for MongoDB and Cloudinary assets.

## 10. Current implementation scope

This is a complete starter application with the main public pages, admin flows, persistence models, REST APIs and service integrations wired. External integrations cannot work until the corresponding API credentials and cloud resources are configured. Add production monitoring, backups, domain/DNS, mail sender verification and a real-device security review before public launch.

## 11. Validation note

The generated source has been checked for JavaScript syntax, JSX parsing and relative import paths. Package installation and the production Webpack build were not run in the generation environment because the npm registry could not be reached. After installing dependencies locally, run `npm run build` from the project root before deployment, then complete an end-to-end test with your own Google, MongoDB, Cloudinary and Resend credentials.
