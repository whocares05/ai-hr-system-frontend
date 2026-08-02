# AI-Powered Recruitment Portal - Frontend UI

Modern React & Next.js 15 Web Application providing candidate application portals, job listings, interactive HR applicant tracking dashboards, and AI shortlisting insights.

---

## Technical Features

- **Framework**: Next.js 15 (App Router, Turbopack)
- **UI & Styling**: React 19, Tailwind CSS v4, Glassmorphism design system
- **Icons**: `lucide-react`
- **HTTP Client**: `axios` with interceptors for JWT auth header management
- **Deployment Platform**: Vercel (100% Free Tier)

---

## Directory Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── hr/              # HR Portal Pages (login, dashboard, jobs, applications)
│   │   ├── jobs/            # Candidate Application Page (`[id]/apply`)
│   │   ├── layout.tsx       # Root Layout with Navigation Header & Theme
│   │   └── page.tsx         # Public Careers / Job Openings Page
│   ├── components/      # Shared Navbar & UI Components
│   └── lib/             # Axios API client setup (`api.ts`)
├── .env.example         # Environment Variables Template
├── .gitignore           # Git ignore rules for node_modules & build artifacts
├── next.config.ts       # Next.js configuration
├── package.json         # Dependencies & scripts
└── tsconfig.json        # TypeScript configuration
```

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 18.17+ or 20+ installed
- `npm` or `yarn`

### 2. Install Dependencies
```bash
# Navigate to frontend directory
cd frontend

# Install package dependencies
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Set the API backend URL:
```env
NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Production Deployment (100% Free on Vercel)

### Step 1: Push Frontend Folder to GitHub
You can push the `frontend/` folder directly to its own GitHub repository.

### Step 2: Deploy on Vercel
1. Go to [Vercel New Project](https://vercel.com/new).
2. Select your GitHub repository.
3. Configure the deployment settings:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `frontend` *(or leave `/` if repository contains only frontend files)*
   - **Build Command**: `npm run build`
4. Add **Environment Variable**:
   - Name: `NEXT_PUBLIC_API_URL`
   - Value: `https://your-backend.onrender.com` *(Your deployed live backend API URL)*
5. Click **Deploy**. Vercel will build your web application in ~1 minute and assign a free HTTPS URL (e.g. `https://your-app.vercel.app`).

---

## Build Verification Command

To test a production build locally before uploading:
```bash
npm run build
```
