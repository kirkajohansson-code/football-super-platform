"use server"

import prisma from "@/lib/db"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import { Role } from "@prisma/client"

export async function createClub(formData: FormData) {
    const session = await auth()

    if (!session || !session.user) {
        return { error: "Unauthorized" }
    }

    const name = formData.get("name") as string
    const logoUrl = formData.get("logoUrl") as string

    if (!name) {
        return { error: "Club name is required" }
    }

    try {
        const club = await prisma.club.create({
            data: {
                name,
                logoUrl,
                ownerId: session.user.id,
            },
        })

        // Automatically assign the creator as CLUB_ADMIN for this session if they weren't already
        // (Note: In a real system, you might want to handle user roles more granularly)
        if (session.user.role === Role.FAN) {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { role: Role.CLUB_ADMIN }
            })
        }

        revalidatePath("/dashboard")
        return { success: true, clubId: club.id }
    } catch (error) {
        console.error("Club creation error:", error)
        return { error: "Failed to create club" }
    }
}

export async function createTeam(formData: FormData) {
    const session = await auth()

    if (!session || !session.user) {
        return { error: "Unauthorized" }
    }

    const clubId = formData.get("clubId") as string
    const name = formData.get("name") as string
    const ageGroup = formData.get("ageGroup") as string

    if (!name || !clubId) {
        return { error: "Name and Club are required" }
    }

    try {
        // Verify ownership
        const club = await prisma.club.findUnique({
            where: { id: clubId }
        })

        if (!club || club.ownerId !== session.user.id) {
            return { error: "You don't have permission to add teams to this club." }
        }

        const team = await prisma.team.create({
            data: {
                name,
                ageGroup,
                clubId,
            },
        })

        revalidatePath("/dashboard")
        return { success: true, teamId: team.id }
    } catch (error) {
        console.error("Team creation error:", error)
        return { error: "Failed to create team" }
    }
}
