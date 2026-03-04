import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import prisma from "@/lib/db"
import { CreateClubForm } from "@/components/team/CreateClubForm"
import { CreateTeamForm } from "@/components/team/CreateTeamForm"

export default async function DashboardPage() {
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    const { user } = session

    // Fetch ownership and memberships
    const userClub = await prisma.club.findFirst({
        where: { ownerId: user.id },
        include: { teams: true }
    })

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-500">
                            {user.name || user.email} ({user.role})
                        </span>
                        <form action="/api/auth/signout" method="POST">
                            <Button variant="outline" size="sm">Sign Out</Button>
                        </form>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0 space-y-8">

                    {/* Admin Prompt */}
                    {user.role === "SUPER_ADMIN" && (
                        <div className="bg-blue-600 rounded-lg shadow-lg p-6 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold">Founder Admin Access</h2>
                                <p className="opacity-90">Manage the entire global football platform.</p>
                            </div>
                            <Link href="/admin">
                                <Button variant="secondary">Open Admin Panel</Button>
                            </Link>
                        </div>
                    )}

                    {/* Club Management Section */}
                    {!userClub ? (
                        <div className="max-w-2xl mx-auto">
                            <CreateClubForm />
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-white rounded-lg shadow p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900">{userClub.name}</h2>
                                        <p className="text-gray-500">Club Owner Dashboard</p>
                                    </div>
                                    {userClub.logoUrl && (
                                        <img src={userClub.logoUrl} alt="Club Logo" className="h-16 w-16 object-contain rounded border" />
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <section>
                                        <h3 className="text-lg font-semibold mb-3">Your Teams</h3>
                                        <div className="space-y-2">
                                            {userClub.teams.map(team => (
                                                <div key={team.id} className="p-3 border rounded-md flex justify-between items-center bg-gray-50">
                                                    <div>
                                                        <p className="font-medium text-blue-900">{team.name}</p>
                                                        <p className="text-xs text-gray-500">{team.ageGroup || 'No age group'}</p>
                                                    </div>
                                                    <Link href={`/team/${team.id}`}>
                                                        <Button variant="ghost" size="sm">Manage</Button>
                                                    </Link>
                                                </div>
                                            ))}
                                            {userClub.teams.length === 0 && (
                                                <p className="text-sm text-gray-400 italic">No teams added yet.</p>
                                            )}
                                        </div>
                                    </section>

                                    <section>
                                        <CreateTeamForm clubId={userClub.id} />
                                    </section>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </main>
        </div>
    )
}
