import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/db"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { PlayerList } from "@/components/team/PlayerList"
import { AddPlayerForm } from "@/components/team/AddPlayerForm"
import { StaffInviteForm } from "@/components/team/StaffInviteForm"
import { Role } from "@prisma/client"

interface TeamPageProps {
    params: Promise<{ id: string }>
}

export default async function TeamPage({ params }: TeamPageProps) {
    const { id } = await params
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    const team = await prisma.team.findUnique({
        where: { id },
        include: {
            club: true,
            players: {
                orderBy: { shirtNumber: 'asc' }
            },
            members: {
                include: { user: true }
            }
        }
    })

    if (!team) {
        redirect("/dashboard")
    }

    // Basic authorization check
    const isAuthorized =
        session.user.role === Role.SUPER_ADMIN ||
        team.club.ownerId === session.user.id ||
        team.members.some(m => m.userId === session.user.id)

    if (!isAuthorized) {
        redirect("/dashboard")
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-12">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                        <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
                        <span>/</span>
                        <span>{team.club.name}</span>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">{team.name}</h1>
                    <p className="text-gray-500">{team.ageGroup || 'General Team'}</p>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Main Roster Section */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">Team Roster</h2>
                            <span className="text-sm font-medium text-gray-500">{team.players.length} Players</span>
                        </div>

                        <PlayerList players={team.players} />

                        <div className="bg-white p-6 rounded-lg shadow space-y-4">
                            <h3 className="font-bold text-gray-700">Team Staff</h3>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center p-3 bg-blue-50 rounded border border-blue-100">
                                    <span className="font-medium">{team.club.ownerId === session.user.id ? "You (Owner)" : "Club Owner"}</span>
                                    <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded tracking-wide">OWNER</span>
                                </div>
                                {team.members.map(member => (
                                    <div key={member.id} className="flex justify-between items-center p-3 bg-gray-50 rounded border">
                                        <span className="font-medium">{member.user.name || member.user.email}</span>
                                        <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded tracking-wide">{member.role}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Management Sidebar */}
                    <div className="space-y-6">
                        <AddPlayerForm teamId={team.id} />
                        <StaffInviteForm teamId={team.id} />

                        <div className="bg-zinc-900 text-white p-6 rounded-lg shadow space-y-4">
                            <h3 className="font-bold text-lg">Next Match Center</h3>
                            <p className="text-sm text-zinc-400">Match center features will appear here once fixtures are synchronized.</p>
                            <Button className="w-full bg-white text-black hover:bg-gray-200" disabled>Create Match</Button>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    )
}
