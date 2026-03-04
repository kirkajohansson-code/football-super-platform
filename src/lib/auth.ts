import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import prisma from "./db"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: PrismaAdapter(prisma),
    session: { strategy: "jwt" },
    pages: {
        signIn: '/login',
    },
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null
                }

                const user = await prisma.user.findUnique({
                    where: { email: credentials.email as string }
                })

                if (!user || !user.passwordHash) {
                    return null
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password as string,
                    user.passwordHash
                )

                if (!isPasswordValid) {
                    return null
                }

                return user
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id

                const dbUser = await prisma.user.findUnique({
                    where: { id: user.id },
                    include: {
                        ownedClubs: { select: { id: true }, take: 1 },
                        teamRoles: { select: { teamId: true }, take: 1 }
                    }
                })

                if (dbUser) {
                    token.role = dbUser.role
                    token.clubId = dbUser.ownedClubs[0]?.id || null
                    token.teamId = dbUser.teamRoles[0]?.teamId || null
                }
            }
            return token
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string
                session.user.role = token.role as string
                session.user.clubId = token.clubId as string | null
                session.user.teamId = token.teamId as string | null
            }
            return session
        }
    }
})
