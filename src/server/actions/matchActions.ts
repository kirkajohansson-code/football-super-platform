"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { pusherServer } from "@/lib/pusher"
import { EventType, MatchStatus } from "@prisma/client"

export async function logMatchEvent(formData: FormData) {
    const session = await auth()
    if (!session?.user) return { error: "Unauthorized" }

    const matchId = formData.get("matchId") as string
    const type = formData.get("type") as EventType
    const minute = parseInt(formData.get("minute") as string) || null
    const playerId = formData.get("playerId") as string || null
    const description = formData.get("description") as string || null

    try {
        const event = await prisma.matchEvent.create({
            data: { matchId, type, minute, playerId, description },
            include: { player: true }
        })

        // If it's a Goal, update the Match score
        if (type === EventType.GOAL) {
            const match = await prisma.match.findUnique({ where: { id: matchId } })
            if (!match) return { error: "Match not found" }

            // Determine which side scored (Simplified for MVP: Staff role context needed)
            // For now, we'll just increment homeScore as a default for testing
            await prisma.match.update({
                where: { id: matchId },
                data: { homeScore: { increment: 1 } }
            })
        }

        // BROADCAST VIA PUSHER
        await pusherServer.trigger(`presence-match-${matchId}`, "MATCH_EVENT_NEW", event)

        revalidatePath(`/match-center/${matchId}`)
        return { success: true }
    } catch (err) {
        console.error("Match Event Error:", err)
        return { error: "Failed to log event" }
    }
}

export async function updateMatchStatus(matchId: string, status: MatchStatus) {
    const session = await auth()
    if (!session?.user) return { error: "Unauthorized" }

    try {
        const match = await prisma.match.update({
            where: { id: matchId },
            data: { status }
        })

        await pusherServer.trigger(`presence-match-${matchId}`, "MATCH_STATUS_CHANGE", { status })

        revalidatePath(`/match-center/${matchId}`)
        return { success: true }
    } catch (err) {
        return { error: "Failed to update status" }
    }
}
