"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { Role } from "@prisma/client"

export async function addPlayerToTeam(formData: FormData) {
    const session = await auth()

    if (!session || !session.user) {
        return { error: "Unauthorized" }
    }

    const teamId = formData.get("teamId") as string
    const firstName = formData.get("firstName") as string
    const lastName = formData.get("lastName") as string
    const shirtNumber = parseInt(formData.get("shirtNumber") as string) || null

    if (!teamId || !firstName || !lastName) {
        return { error: "First name and Last name are required" }
    }

    try {
        // Permission check: Must be Super Admin or Staff/Admin of this team/club
        const team = await prisma.team.findUnique({
            where: { id: teamId },
            include: { club: true }
        })

        if (!team) return { error: "Team not found" }

        const isAuthorized =
            session.user.role === Role.SUPER_ADMIN ||
            team.club.ownerId === session.user.id
        // (Future: check TeamMember table for STAFF role)

        if (!isAuthorized) {
            return { error: "You don't have permission to manage this team." }
        }

        const player = await prisma.playerProfile.create({
            data: {
                firstName,
                lastName,
                shirtNumber,
                teamId,
            },
        })

        revalidatePath(`/team/${teamId}`)
        return { success: true, playerId: player.id }
    } catch (error) {
        console.error("Player registration error:", error)
        return { error: "Failed to register player" }
    }
}

export async function inviteStaff(formData: FormData) {
    const session = await auth()

    if (!session || !session.user) {
        return { error: "Unauthorized" }
    }

    const teamId = formData.get("teamId") as string
    const email = formData.get("email") as string

    // For MVP, we just direct-add them to the team if the user exists, 
    // or we'd send an email (omitted here).

    try {
        const userToInvite = await prisma.user.findUnique({
            where: { email }
        })

        if (!userToInvite) {
            return { error: "User with this email not found. They must register first." }
        }

        await prisma.teamMember.create({
            data: {
                userId: userToInvite.id,
                teamId,
                role: Role.TEAM_STAFF
            }
        })

        // Also update their global role if they were just a FAN
        if (userToInvite.role === Role.FAN) {
            await prisma.user.update({
                where: { id: userToInvite.id },
                data: { role: Role.TEAM_STAFF }
            })
        }

        revalidatePath(`/team/${teamId}`)
        return { success: true }
    } catch (error) {
        return { error: "Failed to invite staff member." }
    }
}
