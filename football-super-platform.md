# Ultimate Football Super Platform (V1 MVP)

## Overview
The Ultimate Football Super Platform is a comprehensive football management and engagement hub. The MVP focuses on delivering a robust real-time match center, deep team and club management capabilities, and a gamified prediction system. The platform is designed to serve founders, club admins, staff, players, and fans, acting as the central source of truth for both internal club operations and external league tracking. Future versions will introduce real-money betting, AI scouting, and deep social features (currently hidden behind feature flags).

## Project Type
**WEB** (Mobile-First Web Application)
*Designed as a responsive web app to ensure accessibility across all devices without App Store friction for the V1 release.*

## Success Criteria
- **Role-Based Access Control**: Admins, Staff, Players, and Fans have proper permissions and distinct views.
- **Team Management**: Complete lifecycle of club creation, staff invites, and player registration is functional.
- **Real-Time Match Center**: Live match events (goals, cards, subs) sync across all connected clients with minimal delay (< 2 seconds) via WebSockets.
- **Predictions**: Users can submit 1X2 predictions and view accurate, real-time leaderboards.
- **Performance**: High reactivity on mobile networks, mitigating heavy data payloads.

## Tech Stack
### Frontend & UI
- **Framework**: Next.js (App Router, React 18+)
- **Styling**: Tailwind CSS v4 + minimal shadcn/ui components (clean, fast, responsive)
- **State/Data Fetching**: React Query (TanStack Query) for seamless API caching and realtime hydration.

### Backend & Real-time
- **API**: Next.js Route Handlers (REST/tRPC)
- **Real-time Engine**: Pusher (or Socket.io) for low-latency WebSocket match updates, chat, and timeline streaming without managing raw socket infrastructure.
- **Background Jobs**: Vercel Cron or Inngest for syncing hourly external league feeds and handling match-end processing.

### Database & Auth
- **Database**: PostgreSQL (Neon.tech or Supabase)
- **ORM**: Prisma (type-safe schema definitions for complex relations)
- **Authentication**: NextAuth.js (Auth.js) with role-based JWTs.
- **Storage**: AWS S3 or Cloudflare R2 for user-uploaded match media (images/video).

## File Structure

```text
/
├── app/
│   ├── (auth)/             # Login, Register, Onboarding
│   ├── (admin)/            # Founder/Super Admin Dashboard
│   ├── (club)/             # Club, Team, Player management interfaces
│   ├── match-center/       # Real-time Match Center & Live Timeline
│   ├── calendar/           # Events & Attendance
│   └── predictions/        # Gamified 1X2 & Leaderboards
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── match/              # Live timeline, stats, event inputs
│   ├── team/               # Roster list, player cards
│   └── chat/               # Match thread chat
├── lib/
│   ├── auth.ts             # NextAuth configuration & RBAC helpers
│   ├── db.ts               # Prisma client
│   ├── pusher.ts           # WebSocket client/server config
│   └── feature-flags.ts    # Centralized toggle for V2 features
├── prisma/
│   └── schema.prisma       # Database schema (PostgreSQL)
└── public/                 # Static assets
```

## Task Breakdown

### Phase 0: Foundation
| UI | Task | Description | Agent | Skill | INPUT → OUTPUT → VERIFY | Priority | Dependencies |
|---|---|---|---|---|---|---|---|
| T0.1 | Initialize App | Scaffold Next.js, Tailwind, and Prisma | `frontend-specialist` | `app-builder` | `N/A` → `Next.js repo` → `localhost:3000 loads` | P0 | None |
| T0.2 | Database Schema | Design tables for User, Role, Club, Team, Player, Match, Event, Prediction | `database-architect` | `database-design` | `Requirements` → `schema.prisma` → `prisma db push succeeds` | P0 | T0.1 |
| T0.3 | Authentication & RBAC | Implement NextAuth with Role checks (Admin, Staff, Player, Fan) | `backend-specialist` | `api-patterns` | `schema.prisma` → `Auth flows` → `Login works, role verified` | P0 | T0.2 |

### Phase 1: Core Management
| UI | Task | Description | Agent | Skill | INPUT → OUTPUT → VERIFY | Priority | Dependencies |
|---|---|---|---|---|---|---|---|
| T1.1 | Club & Team Management | UI/API for creating clubs, teams, and managing staff invites | `backend-specialist` | `nodejs-best-practices` | `Club data` → `DB records` → `User can create & view club` | P1 | T0.3 |
| T1.2 | Player Registration | UI/API for adding players, linking fan/parent, and player cards | `frontend-specialist` | `frontend-design` | `Player details` → `Player profile` → `Card displays num, pic, team` | P1 | T1.1 |
| T1.3 | Admin Dashboard | Founder dashboard to view all entities and manage feature flags | `frontend-specialist` | `react-best-practices` | `Admin Session` → `Dashboard UI` → `Can toggle betting/feed OFF` | P1 | T0.3 |

### Phase 2: Match Center & Real-Time (The Core)
| UI | Task | Description | Agent | Skill | INPUT → OUTPUT → VERIFY | Priority | Dependencies |
|---|---|---|---|---|---|---|---|
| T2.1 | External API Sync | Cron job to fetch external fixtures, results, standings (hourly/5m) | `backend-specialist` | `api-patterns` | `3rd Party API` → `Sync to DB` → `Matches populate in DB` | P1 | T0.2 |
| T2.2 | Match Center UI | Live timeline, basic stats, and staff input controls | `frontend-specialist` | `frontend-design` | `Match Data` → `Match View` → `Displays current score/timeline` | P1 | T1.1 |
| T2.3 | WebSocket Integration | Implement Pusher for live event broadcasts (goal, card, sub, time) | `backend-specialist` | `nodejs-best-practices` | `Staff Input` → `Pusher Event` → `Client updates without refresh` | P1 | T2.2 |
| T2.4 | Match Thread Chat | Minimal live chat tied to specific match | `frontend-specialist` | `react-best-practices` | `Chat Text` → `Pusher Event` → `Message appears for all in room` | P2 | T2.3 |

### Phase 3: Engagement & Operations
| UI | Task | Description | Agent | Skill | INPUT → OUTPUT → VERIFY | Priority | Dependencies |
|---|---|---|---|---|---|---|---|
| T3.1 | Calendar & Attendance | Train/Match schedule with RSVP/absence reason | `frontend-specialist` | `frontend-design` | `Events` → `Calendar View` → `Player can mark 'absent: sick'` | P2 | T1.2 |
| T3.2 | Media Uploads | S3 integration to attach photos/videos to matches (admin moderation) | `backend-specialist` | `api-patterns` | `File` → `S3 URL` → `Media displays in match timeline` | P2 | T2.2 |
| T3.3 | Predictions & Leaderboard | Gamified 1X2 free picks with basic point scoring per league | `backend-specialist` | `database-design` | `User Pick` → `Leaderboard` → `Points calculate on match end` | P2 | T2.1 |

## ✅ PHASE X: Verification Checklist
This phase must be successfully executed before the project is considered complete.

- [ ] Lint: `npm run lint && npx tsc --noEmit`
- [ ] Security: `python .agent/skills/vulnerability-scanner/scripts/security_scan.py .`
- [ ] Build: `npm run build`
- [ ] UX Audit: `python .agent/skills/frontend-design/scripts/ux_audit.py .`
- [ ] NO purple/violet hex codes used in UI.
- [ ] NO standard template layouts (custom UI/UX specific to football).
- [ ] Socratic Gate was respected before architecture design.
