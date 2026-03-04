# Ultimate Football Super Platform - System Architecture

This document defines the systemic boundaries, service topology, and event flows that power the platform. It assumes the provided context constraint: Next.js + Typescript + Tailwind + Prisma + NextAuth + Pusher + Antigravity Kit 2.0.

---

## 1. Service Topology (Monolithic Core with Distributed Edges)

The architecture deliberately employs a unified Next.js repository acting as a modular monolith, distributing specific heavy workloads to external services.

### Core Services
1.  **Frontend Delivery (Next.js Application Edge)**
    *   **Responsibility**: Renders the React UI (RSC and Client Components), handles localized routing, and mitigates hydration mismatched via React Query.
    *   **Boundary**: Handles User Interaction → Dispatching Server Actions.

2.  **API Gateway & Auth Layer (Next.js API Routes + NextAuth)**
    *   **Responsibility**: Enforces Role-Based Access Control (RBAC) across all boundary entry points. Validates incoming requests.
    *   **Boundary**: HTTP `/api/*` and Server Action context authentication.

3.  **Data Persistence Layer (Prisma + PostgreSQL)**
    *   **Responsibility**: Single Source of Truth for strictly relational state (Clubs, Teams, Users, Match Outcomes, Predictions).
    *   **Boundary**: Cannot be accessed directly from the client; entirely encapsulated within Next.js Server Actions and API route logic.

4.  **Real-Time Data Plane (Pusher)**
    *   **Responsibility**: Broadcasts low-latency payload states directly to connected clients without hitting the Next.js origin for polling.
    *   **Boundary**: Bi-directional communication. Server triggers events; Clients subscribe to `presence` specific channels.

5.  **External Data Sync Service (Vercel Cron + Integration Logic)**
    *   **Responsibility**: Ingests, normalizes, and maps third-party football API data into the core Data Persistence Layer.
    *   **Boundary**: Runs asynchronously decoupled from user requests to prevent frontend blocking.

---

## 2. Agent Ecosystem (Antigravity Kit 2.0 Mapping)

Developing and expanding this architecture leverages the intelligence of the predefined agent system based on the `CODEBASE.md` rules.

*   `frontend-specialist`: Owns the UI state management (Zustand/React Query), React component reusability, and ensuring shadcn tailwind aesthetics map to the mobile-first requirement.
*   `backend-specialist`: Owns Prisma interactions, API routes, Cron Job configurations, and the real-time Pusher server architecture.
*   `database-architect`: Dictates Prisma schema evolution, ensures index performance on Match querying, and designs database constraints to enforce RBAC.
*   `security-auditor`: Validates that Server Actions correctly enforce Auth/Role tokens and that Pusher channels rely on NextAuth session verification.

---

## 3. Core Event Flows

### A. Live Match Operations (The "Hot Path")
The Match Center dictates the highest throughput requirement of the application.

1. **Trigger**: `TEAM_STAFF` inputs a "Goal" via the Match Center UI.
2. **Action**: Next.js Server Action (`logMatchEvent`) is invoked.
3. **Persist**: 
   * Validates `session.user.role === TEAM_STAFF` AND `user.teamId === match.teamId`.
   * Inserts `MatchEvent` via Prisma Transaction.
   * Updates `Match.score`.
4. **Broadcast**: The server concurrently calls `pusher.trigger('presence-match-UUID', 'EVENT_NEW', payload)`.
5. **Hydrate**: All fans viewing the match receive the pusher event, triggering a local state or `React Query` cache update, avoiding an expensive generic `router.refresh()`.

### B. Predictions Evaluation (The "Batch Path")
Predictions run asynchronously after a match concludes.

1. **Trigger**: External Data Sync Service detects `match.status === FULL_TIME`.
2. **Action**: Background queue/job is created to process `Match-UUID`.
3. **Persist**:
   * Fetch all `Predictions` associated with `Match-UUID`.
   * Compare `Prediction.pick` with actual outcomes.
   * Update `PointsEarned` and calculate Leaderboard aggregates.
4. **Hydrate**: Next time a user accesses the Leaderboard, the cached RSC is revalidated.

---

## 4. Database Boundaries

The database architecture is strictly walled to prevent cascading deletions and ensure referential integrity for historical football data.

*   **Identities (User, Role, Auth)**: 
    * Completely abstracted from purely "football" logic. A User *can* be linked to a PlayerProfile or Club, but a Club should not directly own a User entity, only a `TeamMember` bridge record.
*   **Organizational Units (Clubs, Teams)**: 
    * Represent structural taxonomy. Teams belong to Clubs.
*   **Sporting Truths (PlayerProfiles, Matches, Events)**: 
    * `PlayerProfile` exists independently of a `User`, allowing Clubs to register players who do not yet use the app.
    * `Match` is structurally tied to a `League` (Internal or External).
*   **Engagement (Chat, Predictions, Attendance)**:
    * Transient data heavily linked to specific Matches or Users. Can be archived or pruned with minimal impact to core Sporting Truths.
