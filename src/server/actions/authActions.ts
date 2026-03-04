"use server"

import prisma from "@/lib/db"
import bcrypt from "bcryptjs"
import { Role } from "@prisma/client"

export async function registerUser(formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    if (!name || !email || !password) {
        return { error: "Missing required fields." }
    }

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email },
        })

        if (existingUser) {
            return { error: "User already exists with that email." }
        }

        const passwordHash = await bcrypt.hash(password, 10)

        // For V1, the first registered user defaults to SUPER_ADMIN, others to FAN
        // You can adjust this logic based on your seed requirements
        const isFirstUser = (await prisma.user.count()) === 0
        const role = isFirstUser ? Role.SUPER_ADMIN : Role.FAN

        await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
                role,
            },
        })

        return { success: true }
    } catch (err) {
        console.error("Registration error:", err)
        return { error: "Failed to register. Please try again." }
    }
}
