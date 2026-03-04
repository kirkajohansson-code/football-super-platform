# Mobile Application & Backend Repository Structure

The Ultimate Football Super Platform uses a unified Next.js App Router repository. Because V1 is a **Mobile-First Web App**, the backend services (API, Real-time) and frontend (Mobile UI) live together in a single monorepo for maximum developer velocity and type safety.

## 1. Directory Structure

```text
/
├── .agent/                 # AI Agent instructions & skills (existing)
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Database migration history
├── public/                 # Static assets (icons, splash screens, generic avatars)
├── src/
│   ├── app/                # Next.js App Router (Frontend & Backend APIs)
│   │   ├── (auth)/         # Auth routes (login, register) - Grouped route
│   │   ├── (admin)/        # Founder Dashboard routes 
│   │   ├── (club)/         # Club/Team/Player Management UI
│   │   ├── match-center/   # Real-time Match Center UI
│   │   ├── calendar/       # Calendar & RSVP UI
│   │   ├── predictions/    # Predictions & Leaderboard UI
│   │   ├── api/            # Backend REST endpoints & Webhooks
│   │   │   ├── external/   # External league sync webhooks/cron
│   │   │   ├── pusher/     # Pusher auth endpoints for presence channels
│   │   │   └── webhooks/   # S3 / Stripe webhooks
│   │   ├── layout.tsx      # Root layout, providers (React Query, Auth)
│   │   └── page.tsx        # Landing / Dashboard redirection
│   │
│   ├── components/         # Reusable React Components
│   │   ├── ui/             # Shadcn-UI & base Tailwind components (buttons, dialogs)
│   │   ├── match/          # Live timeline, scoreboards, event inputs
│   │   ├── team/           # Roster lists, player cards
│   │   └── chat/           # Match thread chat
│   │
│   ├── lib/                # Shared utilities & configurations
│   │   ├── auth.ts         # NextAuth configuration and RBAC validation
│   │   ├── db.ts           # Prisma client singleton
│   │   ├── pusher.ts       # Pusher Server & Client initialization
│   │   ├── utils.ts        # Tailwind merge & formatting helpers
│   │   └── feature-flags.ts# Central toggles for Betting/Scouting
│   │
│   ├── types/              # Global TypeScript interfaces
│   │   └── index.d.ts      # Enums, API response types (inferred from Prisma)
│   │
│   └── server/             # Server Actions (Backend Logic)
│       ├── actions/        # Separated logic (e.g., clubActions.ts, matchActions.ts)
│       └── jobs/           # Cron logic for external sync
│
├── package.json            # Dependencies & NPM scripts
├── tailwind.config.ts      # Tailwind styling tokens
└── tsconfig.json           # Type definitions
```

## 2. Mobile Architecture (Frontend)

Even though it's a Next.js app, we treat the architecture as a Mobile App:

- **UI Framework:** Tailwind CSS with a mobile-first `min-width` approach.
- **State Management:** 
  - Server state: TanStack React Query (for caching and realtime hydration)
  - Auth state: `next-auth/react` (`useSession`)
  - Local state: Zustand (for complex local UI states like match-event-builder)
- **Real-Time Data Flow:**
  - Base data loads via React Server Components (RSC) for instantaneous first paint.
  - Client components subscribe to Pusher standard channels `presence-match-[id]`.
  - When Pusher receives an event (e.g., `GOAL`), React Query's `setQueryData` modifies the local cache, instantly updating the UI without a roundtrip.

## 3. Backend Service Structure

The "backend" exists synchronously within the Next.js `src/server` and `src/app/api` directories.

- **Data Layer:** Prisma interacts with PostgreSQL. All operations are strictly typed.
- **Mutations (Server Actions):** Functions inside `src/server/actions/` handle the business logic (e.g., validating staff permissions, writing the event to Prisma, and triggering Pusher).
- **Scheduled Tasks:** Functions in `src/server/jobs/syncExternalFixtures.ts` are exposed via an authenticated API endpoint (`/api/external/sync`) that is triggered hourly by Vercel Cron.
- **Feature Flags:** A central `lib/feature-flags.ts` dictionary securely prevents V2 modules (Real-money Betting, Scouting) from loading UI or processing API routes.

## Next Steps
The repository is now ready for dependency installation and sequential task execution based on `football-super-platform.md`.
