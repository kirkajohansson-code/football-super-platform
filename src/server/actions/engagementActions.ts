"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { AttendanceStatus } from "@prisma/client"

export async function submitAttendance(matchId: string, status: AttendanceStatus, reason: string = "") {
    const session = await auth()
    if (!session?.user) return { error: "Unauthorized" }

    try {
        await prisma.attendance.upsert({
            where: {
                userId_matchId: {
                    userId: session.user.id,
                    matchId: matchId
                }
            },
            update: { status, reason },
            create: {
                userId: session.user.id,
                matchId: matchId,
                status,
                reason
            }
        })

        revalidatePath(`/match-center/${matchId}`)
        revalidatePath(`/team`) // Revalidate team dashboard if needed
        return { success: true }
    } catch (error) {
        console.error("Attendance Error:", error)
        return { error: "Failed to submit attendance" }
    }
}
