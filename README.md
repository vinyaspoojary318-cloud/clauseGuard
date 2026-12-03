# ClauseGuard — Smart B2B Service & Retainer Scope Auditor

ClauseGuard helps agencies, consultancies, and freelancers track baseline Statement of Work (SOW) deliverables, log incoming client requests, detect scope creep using **Groq AI (`llama-3.3-70b-versatile`)**, estimate billable impact, and draft ready-to-send change-order addendums.

## Tech Stack
- **Framework:** Next.js (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS (responsive Flexbox & Grid)
- **State Management:** React Hooks (`useState`, `useEffect`) + React Context API (`ClauseGuardProvider`)
- **REST API:** Next.js Route Handlers (`/api/projects`, `/api/requests`, `/api/analyze-scope`)
- **AI Engine:** Groq SDK (`groq-sdk`) using `llama-3.3-70b-versatile` in JSON mode

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your server-side Groq API key:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local`:
   ```env
   GROQ_API_KEY=gsk_your_actual_groq_key
   ```
   > **Security:** Never prefix `GROQ_API_KEY` with `NEXT_PUBLIC_` and never commit `.env.local` to GitHub.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Testing & Verification
- **Production build check:** `npm run build`
- **Lint check:** `npm run lint`
- **Demo flow:**
  1. On `/`, click **Run Groq Scope Audit** on the pre-seeded pending request (*Enable Okta SAML SSO for institutional LP logins*).
  2. Log a new client request using the validated form on the left and inspect the generated **Change-Order Addendum** modal.
  3. Navigate to `/projects` to create a new baseline SOW with exclusions, and `/addendums` to review all drafted change orders.

## Deployment (Vercel)
1. Push the repository to GitHub (`.gitignore` excludes `.env.local`).
2. Import the repository in Vercel.
3. Add `GROQ_API_KEY` in **Project Settings → Environment Variables**.
4. Deploy.
