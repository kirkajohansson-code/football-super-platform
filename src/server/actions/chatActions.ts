"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { pusherServer } from "@/lib/pusher"

export async function postMatchMessage(matchId: string, text: string) {
    const session = await auth()
    if (!session?.user) return { error: "Unauthorized" }

    if (!text.trim()) return { error: "Message cannot be empty" }

    try {
        const message = await prisma.matchMessage.create({
            data: {
                matchId,
                userId: session.user.id,
                text,
            },
            include: {
                user: { select: { name: true, email: true } }
            }
        })

        const pusherPayload = {
            id: message.id,
            userId: message.userId,
            userName: message.user.name || message.user.email,
            text: message.text,
            createdAt: message.createdAt.toISOString()
        }

        await pusherServer.trigger(`presence-match-${matchId}`, "MATCH_CHAT_SYNC", pusherPayload)

        return { success: true }
    } catch (err) {
        console.error("Chat Error:", err)
        return { error: "Failed to send message" }
    }
}
