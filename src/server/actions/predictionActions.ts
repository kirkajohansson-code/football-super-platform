"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { PredictionPick } from "@prisma/client"

export async function submitPrediction(matchId: string, pick: PredictionPick, scoreH?: number, scoreA?: number) {
    const session = await auth()
    if (!session?.user) return { error: "Unauthorized" }

    try {
        await prisma.prediction.upsert({
            where: {
                userId_matchId: {
                    userId: session.user.id,
                    matchId: matchId
                }
            },
            update: { pick, exactScoreH: scoreH, exactScoreA: scoreA },
            create: {
                userId: session.user.id,
                matchId: matchId,
                pick,
                exactScoreH: scoreH,
                exactScoreA: scoreA
            }
        })

        revalidatePath(`/match-center/${matchId}`)
        return { success: true }
    } catch (error) {
        console.error("Prediction Error:", error)
        return { error: "Failed to submit prediction" }
    }
}
