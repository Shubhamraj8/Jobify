# Jobify

A job portal for job seekers and recruiters, built with microservices. Search roles, apply with one saved resume, and get an email when a recruiter updates your application.

**Next.js · Node.js · TypeScript · PostgreSQL · Kafka · Redis · Gemini · Razorpay**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img alt="Jobify home page with a job search bar and the latest roles" src="docs/screenshots/home.png">
</picture>

[Features](#features) | [Architecture](#architecture) | [Getting started](#getting-started) | [Environment variables](#environment-variables) | [API](#api) | [Roadmap](#roadmap)

## Features

### Search and apply

Jobs are grouped by company. Search by title and city, filter by job type and work location, and apply in one click. Anyone can browse without an account.

![Open roles grouped by company, in dark mode](docs/screenshots/jobs.png)

| Job page | Your account |
|---|---|
| ![Job description beside salary, location and the Apply button](docs/screenshots/job.png) | ![Profile with the status of each application](docs/screenshots/account.png) |

### AI tools

Two tools powered by Google Gemini, on the home page:

- **Resume check** scores a PDF resume for applicant tracking systems and lists what to fix first.
- **Career guide** takes your skills and suggests roles that fit and what to learn next.

![Resume check scoring a resume 92, next to a career guide](docs/screenshots/ai-tools.png)

### For recruiters

Add up to three companies, then post, edit and close jobs. Every applicant is listed in one table with their profile and resume. Marking someone hired or rejected emails them.

![Applicants table with status filters](docs/screenshots/applicants.png)

### Priority plan

Job seekers can pay ₹119 through Razorpay to have their applications listed first for 30 days, with a Priority label. It is a one-time payment and doesn't renew by itself.

![Priority plan page](docs/screenshots/subscribe.png)

### On your phone

<img alt="Job search on a phone" src="docs/screenshots/mobile.png" width="280">

Also included: email and password sign-in, password reset by email, profile photos, skills, and light and dark themes.

*Screenshots use sample data.*

## Architecture

```mermaid
flowchart LR
    Web[Next.js web app] --> Auth[auth]
    Web --> User[user]
    Web --> Job[job]
    Web --> Payment[payment]
    Web --> Utils[utils]

    Auth & User & Job & Payment --> DB[(PostgreSQL)]
    Auth --> Redis[(Redis)]
    Payment --> Razorpay
    Auth & User & Job -- file uploads --> Utils
    Auth & Job -- send-mail topic --> Kafka[[Kafka]]
    Kafka --> Utils
    Utils --> Cloudinary
    Utils --> Gmail
    Utils --> Gemini
```

Emails are sent through Kafka, so a slow mail server never holds up a request.

| Folder | Port | What it does |
|---|---|---|
| `frontend` | 3000 | Web app |
| `services/auth` | 5000 | Sign up, sign in, password reset |
| `services/utils` | 5001 | File uploads, email sending, AI tools |
| `services/user` | 5002 | Profiles, skills, job applications |
| `services/job` | 5003 | Companies, jobs, applicant review |
| `services/payment` | 5004 | Priority plan payments |

### Tech stack

| Area | Tools |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS 4 |
| Backend | Node.js, Express 5, TypeScript |
| Data | PostgreSQL (Neon), Redis |
| Messaging | Apache Kafka |
| External services | Cloudinary, Google Gemini, Gmail SMTP, Razorpay |

## Getting started

You need Node.js 20.9 or newer, Docker (for Kafka), and accounts for Neon, a Redis host such as Upstash, Cloudinary, Gmail, Google AI Studio and Razorpay.

**1. Clone the repo**

```bash
git clone https://github.com/Shubhamraj8/Jobify.git
cd Jobify
```

**2. Start Kafka**

```bash
docker run -d --name kafka -p 9092:9092 apache/kafka:latest
```

**3. Start the services**

Do this for `auth`, `utils`, `job`, `user` and `payment`, each in its own terminal. Start `auth` first, because it creates the users table.

```bash
cd services/auth
cp .env.example .env    # then fill in the values
npm run build           # installs packages and compiles
npm start
```

While developing, use `npm run dev` instead of `npm start` to rebuild on every change.

**4. Start the web app**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Each service has a `.env.example` to copy. Names are case-sensitive.

| Variable | Used by | Value |
|---|---|---|
| `PORT` | all services | See the port table above |
| `DB_URL` | auth, user, job, payment | Neon connection string, the same in all four |
| `JWT_SEC` | auth, user, job, payment | Any long random string, the same in all four |
| `UPLOAD_SERVICE` | auth, user, job | `http://localhost:5001` |
| `Kafka_Broker` | auth, job, utils | `localhost:9092` |
| `Redis_url` | auth | Must start with `redis://` or `rediss://` |
| `Frontend_Url` | auth | `http://localhost:3000`, used in reset emails |
| `CLOUD_NAME`, `API_KEY`, `API_SECRET` | utils | From the Cloudinary dashboard |
| `SMTP_User`, `SMTP_Password` | utils | Gmail address and an [app password](https://myaccount.google.com/apppasswords) |
| `GEMINI_API_KEY` | utils | From [Google AI Studio](https://aistudio.google.com/apikey) |
| `Razorpay_Key`, `Razorpay_Secret` | payment | Razorpay dashboard, under Account & Settings > API Keys. Use Test Mode keys while developing |

The web app needs no configuration when the services use the ports above.

To open resumes from Cloudinary, turn on **Allow delivery of PDF and ZIP files** in its security settings.

## API

Send the token from sign-in as `Authorization: Bearer <token>`.

<details>
<summary><b>Auth</b> <code>/api/auth</code></summary>

| Method | Path | Access |
|---|---|---|
| POST | `/register` | Public |
| POST | `/login` | Public |
| POST | `/forgot` | Public |
| POST | `/reset/:token` | Public |

</details>

<details>
<summary><b>User</b> <code>/api/user</code></summary>

| Method | Path | Access |
|---|---|---|
| GET | `/me` | Signed in |
| GET | `/:userId` | Signed in |
| PUT | `/update/profile` | Signed in |
| PUT | `/update/pic` | Signed in |
| PUT | `/update/resume` | Signed in |
| POST, DELETE | `/update/skills` | Signed in |
| POST | `/apply/job` | Job seeker |
| GET | `/application/all` | Signed in |

</details>

<details>
<summary><b>Job</b> <code>/api/job</code></summary>

| Method | Path | Access |
|---|---|---|
| GET | `/all?title=&location=` | Public |
| GET | `/:jobId` | Public |
| POST | `/new` | Recruiter |
| PUT | `/:jobId` | Recruiter who posted it |
| POST | `/company/new` | Recruiter |
| GET | `/company/all` | Recruiter |
| GET | `/company/:companyId` | Public |
| DELETE | `/company/:companyId` | Recruiter who owns it |
| GET | `/application/:jobId` | Recruiter who posted it |
| PUT | `/application/update/:applicationId` | Recruiter who posted it |

</details>

<details>
<summary><b>Payment</b> <code>/api/payment</code></summary>

| Method | Path | Access |
|---|---|---|
| GET | `/plan` | Public |
| POST | `/checkout` | Job seeker |
| POST | `/verify` | Job seeker |

</details>

<details>
<summary><b>Utils</b> <code>/api/utils</code></summary>

| Method | Path | Access |
|---|---|---|
| POST | `/upload` | Used by the other services |
| POST | `/career` | Public |
| POST | `/resume-analyser` | Public |

</details>

## Roadmap

- [x] Authentication and password reset
- [x] Profiles, companies, jobs and applications
- [x] AI resume check and career guide
- [x] Web app
- [x] Paid plan that shows a job seeker's applications first
- [ ] Rate limits on the AI tools
- [ ] Deployment
