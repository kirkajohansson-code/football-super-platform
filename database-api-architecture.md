# Database Schema & API Architecture Design

This document outlines the Prisma database schema and the API routing strategy for the Ultimate Football Super Platform (V1 MVP).

## 1. Database Schema (Prisma)

The schema utilizes PostgreSQL via Prisma. It adheres to the V1 MVP scope: robust team management, match center, basic gamification, and role-based access.

```prisma
// schema.prisma

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ----------------------------------------------------------------------
// ENUMS
// ----------------------------------------------------------------------

enum Role {
  SUPER_ADMIN
  CLUB_ADMIN
  TEAM_STAFF
  PLAYER
  FAN            // Spectator/Parent
}

enum MatchStatus {
  SCHEDULED
  FIRST_HALF
  HALF_TIME
  SECOND_HALF
  FINISHED
  CANCELED
}

enum EventType {
  MATCH_START
  GOAL
  ASSIST
  YELLOW_CARD
  RED_CARD
  SUBSTITUTION
  HALF_TIME
  FULL_TIME
}

enum AttendanceStatus {
  ATTENDING
  ABSENT
  UNKNOWN
}

enum PredictionPick {
  HOME_WIN
  DRAW
  AWAY_WIN
}

// ----------------------------------------------------------------------
// MODELS
// ----------------------------------------------------------------------

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  passwordHash  String?
  image         String?
  role          Role      @default(FAN)
  createdAt     DateTime  @default(now())

  // Relations
  ownedClubs        Club[]             @relation("ClubOwner")
  teamRoles         TeamMember[]       // Staff/Player connections
  linkedPlayers     PlayerProfile[]    @relation("FanToPlayer") // Parents/Fans linking
  messages          MatchMessage[]
  predictions       Prediction[]
  attendances       Attendance[]
  uploadedMedia     MatchMedia[]
}

model Club {
  id          String   @id @default(cuid())
  name        String
  logoUrl     String?
  ownerId     String
  owner       User     @relation("ClubOwner", fields: [ownerId], references: [id])
  createdAt   DateTime @default(now())

  teams       Team[]
}

model Team {
  id          String   @id @default(cuid())
  clubId      String
  club        Club     @relation(fields: [clubId], references: [id])
  name        String
  ageGroup    String?  // e.g., "U18", "First Team"

  members     TeamMember[]
  players     PlayerProfile[]
  
  // Relations for Matches
  homeMatches Match[] @relation("HomeMatches")
  awayMatches Match[] @relation("AwayMatches")
}

// Join table for User <-> Team assignment (e.g., Staff assigning roles)
model TeamMember {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  teamId      String
  team        Team     @relation(fields: [teamId], references: [id])
  role        Role     // Determines access within the specific team context
  joinedAt    DateTime @default(now())

  @@unique([userId, teamId])
}

// Separate Player Profile representing the "Football identity"
model PlayerProfile {
  id          String   @id @default(cuid())
  teamId      String
  team        Team     @relation(fields: [teamId], references: [id])
  
  firstName   String
  lastName    String
  shirtNumber Int?
  avatarUrl   String?
  
  // Optional link to actual user account, enabling invites
  userId      String?  @unique
  
  // Link to parents/fans who follow this specific player
  fanId       String?  
  fanUser     User?    @relation("FanToPlayer", fields: [fanId], references: [id])

  events      MatchEvent[]
}

model League {
  id          String   @id @default(cuid())
  name        String
  isExternal  Boolean  @default(false)
  externalId  String?  @unique
  
  matches     Match[]
}

model Match {
  id          String      @id @default(cuid())
  leagueId    String
  league      League      @relation(fields: [leagueId], references: [id])
  
  homeTeamId  String?
  homeTeam    Team?       @relation("HomeMatches", fields: [homeTeamId], references: [id])
  homeScore   Int         @default(0)
  
  awayTeamId  String?
  awayTeam    Team?       @relation("AwayMatches", fields: [awayTeamId], references: [id])
  awayScore   Int         @default(0)
  
  // Fallbacks for external non-registered teams
  externalHomeTeamName String?
  externalAwayTeamName String?
  
  startTime   DateTime
  status      MatchStatus @default(SCHEDULED)
  externalId  String?     @unique // For identifying sync targets

  events      MatchEvent[]
  messages    MatchMessage[]
  media       MatchMedia[]
  predictions Prediction[]
  attendances Attendance[]
}

model MatchEvent {
  id          String    @id @default(cuid())
  matchId     String
  match       Match     @relation(fields: [matchId], references: [id])
  type        EventType
  minute      Int?      // 45, 90+2, etc.
  
  // The player related to the event (scorer, carded player)
  playerId    String?
  player      PlayerProfile? @relation(fields: [playerId], references: [id])
  
  description String?   // "Free Kick", "Sub: X for Y"
  createdAt   DateTime  @default(now())
}

model Attendance {
  id          String           @id @default(cuid())
  userId      String
  user        User             @relation(fields: [userId], references: [id])
  matchId     String
  match       Match            @relation(fields: [matchId], references: [id])
  status      AttendanceStatus @default(UNKNOWN)
  reason      String?          // Free-text reason (e.g. sick)

  @@unique([userId, matchId])
}

model MatchMessage {
  id          String   @id @default(cuid())
  matchId     String
  match       Match    @relation(fields: [matchId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  text        String
  createdAt   DateTime @default(now())
}

model MatchMedia {
  id          String   @id @default(cuid())
  matchId     String
  match       Match    @relation(fields: [matchId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  url         String
  createdAt   DateTime @default(now())
}

model Prediction {
  id           String         @id @default(cuid())
  userId       String
  user         User           @relation(fields: [userId], references: [id])
  matchId      String
  match        Match          @relation(fields: [matchId], references: [id])
  pick         PredictionPick
  exactScoreH  Int?           // Optional extra exact score 
  exactScoreA  Int?
  pointsEarned Int?           // Computed when match finishes

  @@unique([userId, matchId])
}
```

---

## 2. API Architecture

Using **Next.js App Router (React Server Components + Server Actions)** for optimal data-fetching, coupled with **Route Handlers (/api)** for external endpoints and Webhook listeners.

### A. Next.js Server Actions (Internal Mutations)
Instead of building standard REST endpoints for UI mutations, the V1 Next.js App will utilize Server Actions for zero-JS fallback, rapid execution, and integrated caching/revalidation capabilities.

*   `createClub(data)`
*   `createTeam(data)`
*   `registerPlayer(data, teamId)`
*   `updateAttendance(matchId, status, reason)`
*   `submitPrediction(matchId, pick, exactScoreH, exactScoreA)`
*   `postMatchMessage(matchId, text)`

### B. REST Endpoints (Internal / External Integration)
*   `GET /api/external/sync` - (Cron) Fetches Fixtures & Results from 3rd Party Provider and creates `Match` / `League` rows.
*   `GET /api/matches/[id]/timeline` - Retrieves hydration state for match center timeline before connecting to WebSockets.
*   `POST /api/webhooks/media` - S3 Multi-part upload completion handler.
*   `POST /api/webhooks/external-live` - If external provider supports live webhooks (faster than cron).

### C. Real-time Events Architecture (Pusher)
Pusher Channels are segmented per match to prevent data leaks and maintain performance.

**Channel Definition:** `presence-match-[matchId]`
*(Presence channels used so we can show "Online: 42 Users" in match thread)*

| Pusher Event Name | Payload Source | Trigger Point | Use Case |
| :--- | :--- | :--- | :--- |
| `MATCH_STATUS_CHANGE` | `{ matchId, status, updatedScore }` | Staff hits 'Start Match' | Update UI timers & state |
| `MATCH_EVENT_NEW` | `MatchEvent` | Staff logs a Goal / Card | Appends to live timeline, flashes UI |
| `MATCH_CHAT_SYNC` | `MatchMessage` | User posts chat | Appends instant message to match thread |
| `MATCH_SCORE_UPDATE`| `{ homeScore, awayScore }` | Staff logs a Goal / VAR overturn | Instantly updates header scoreboard |

### Data Flow Execution: Logging a Goal
1. **Coach (TEAM_STAFF)** clicks "Add Goal" on Match Center dashboard.
2. **Server Action** `logGoalEvent(matchId, playerId, minute)` executes securely.
3. **Database** creates `MatchEvent` + updates `Match.homeScore` using Prisma transaction.
4. **Backend Trigger:** Server simultaneously calls `pusher.trigger('presence-match-X', 'MATCH_EVENT_NEW', eventObj)`.
5. **Client Devices** connected via `pusher-js` immediately append the goal to the timeline component without refreshing the page.
