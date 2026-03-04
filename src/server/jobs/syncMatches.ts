import prisma from "@/lib/db"
import { MatchStatus, EventType } from "@prisma/client"

/**
 * SIMULATED EXTERNAL SYNC JOB
 * In a production environment, this would fetch from Football-Data.org or API-Football.
 * For MVP, we'll generate some simulated upcoming matches and results.
 */
export async function syncExternalMatches() {
    console.log("Starting external match sync...")

    // 1. Ensure we have a default "External League"
    const league = await prisma.league.upsert({
        where: { externalId: "PL_2025" },
        update: { name: "Premier League (Simulated)" },
        create: {
            name: "Premier League (Simulated)",
            isExternal: true,
            externalId: "PL_2025"
        }
    })

    // 2. Simulated Fixtures
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)

    const fixtures = [
        {
            externalId: "ext_m_1",
            homeName: "Manchester City",
            awayName: "Arsenal",
            startTime: today,
        },
        {
            externalId: "ext_m_2",
            homeName: "Liverpool",
            awayName: "Chelsea",
            startTime: tomorrow,
        }
    ]

    for (const f of fixtures) {
        await prisma.match.upsert({
            where: { externalId: f.externalId },
            update: { startTime: f.startTime },
            create: {
                externalId: f.externalId,
                leagueId: league.id,
                externalHomeTeamName: f.homeName,
                externalAwayTeamName: f.awayName,
                startTime: f.startTime,
                status: "SCHEDULED"
            }
        })
    }

    console.log("Match sync complete.")
    return { success: true }
}
