# FlowDesk — Frontend

Web client for **FlowDesk**, an IT service management application: employees submit support requests, and agents and managers triage, assign, track and resolve them.

The REST API lives in [flowdesk-backend](https://github.com/amiineee863/flowdesk-backend).

![Dashboard](docs/screenshots/dashboard.png)

## Features

- Login, self-registration and protected routes using a JWT from the API
- **Role-aware UI**: navigation and actions depend on the user's permissions, and each ticket's response from the API says which actions are allowed, so the UI never shows a button the backend would reject
- **Ticket list** with full-text search, reference lookup (`FD-00042`), status/priority chips, category, assignee and overdue filters, sorting and pagination. Filters are kept in the URL so views can be shared and bookmarked
- **Ticket page**: status workflow buttons, assignment (pick an agent, take a ticket, release it), editing, a conversation with internal notes visible only to support staff, intervention logging with time spent, and the full history timeline
- **Home page** tailored to the user: an employee sees their requests and what is waiting on them, an agent sees their queue and the unassigned tickets
- **Team dashboard**: active / unassigned / overdue counters, SLA compliance, average resolution time, created-vs-resolved trend, breakdowns by status, priority and category, and agent workload
- **Administration**: user management (create, edit roles, disable, reset password) and an editable role × permission matrix
- Responsive layout down to phone width

| Ticket list | Ticket details |
|---|---|
| ![Tickets](docs/screenshots/tickets.png) | ![Ticket](docs/screenshots/ticket.png) |

| History | Roles & permissions |
|---|---|
| ![History](docs/screenshots/history.png) | ![Roles](docs/screenshots/roles.png) |

<p align="center"><img src="docs/screenshots/mobile.png" alt="Mobile" width="300"></p>

## Tech stack

- React 19 + TypeScript
- Vite
- React Router
- TanStack Query for server state (caching, invalidation after mutations)
- Tailwind CSS
- Recharts for the dashboard
- lucide-react icons
- nginx in the production image

## Project structure

```
src
├── api           fetch client, typed endpoints and DTO types
├── auth          auth context, route guards
├── components    layout, form controls, badges, ticket table, pagination
├── lib           formatting helpers, hooks
└── pages
    ├── ticket    ticket page sections (status, assignee, conversation, interventions, history)
    └── admin     users and roles
```

## Getting started

Requires Node 22+ and a running backend (see the backend README; the `demo` profile loads sample data).

```bash
npm install
npm run dev
```

The app runs on http://localhost:5173. The dev server proxies `/api` to `http://localhost:8080` (change it with `VITE_PROXY_TARGET`).

Demo accounts (password `demo1234`, with the backend in the `demo` profile):

| Role | Email |
|---|---|
| Manager | `nadia.haddad@flowdesk.local` |
| Agent | `karim.mansouri@flowdesk.local` |
| Employee | `sara.benali@flowdesk.local` |

### Scripts

| Command | |
|---|---|
| `npm run dev` | dev server with hot reload |
| `npm run build` | type-check and production build |
| `npm run lint` | oxlint |
| `npm run preview` | serve the production build |

## Running the whole application with Docker

Clone both repositories side by side:

```
flowdesk/
├── flowdesk-backend
└── flowdesk-frontend
```

Then, from `flowdesk-frontend`:

```bash
cp .env.example .env    # set POSTGRES_PASSWORD and JWT_SECRET (openssl rand -base64 48)
docker compose up -d --build
```

This starts PostgreSQL, the API and nginx serving the frontend at http://localhost:3000. nginx forwards `/api` to the backend container, so the browser only ever talks to a single origin.
