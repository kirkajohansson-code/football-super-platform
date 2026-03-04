import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import prisma from "@/lib/db"
import { MatchCenterUI } from "@/components/match/MatchCenterUI"
import { MatchChat } from "@/components/chat/MatchChat"
import { AttendanceRSVP } from "@/components/match/AttendanceRSVP"
import { PredictionForm } from "@/components/match/PredictionForm"

interface MatchPageProps {
    params: Promise<{ id: string }>
}

export default async function MatchPage({ params }: MatchPageProps) {
    const { id } = await params
    const session = await auth()

    if (!session) {
        redirect("/login")
    }

    const match = await prisma.match.findUnique({
        where: { id },
        include: {
            league: true,
            homeTeam: true,
            awayTeam: true,
            events: {
                include: { player: true },
                orderBy: { createdAt: 'desc' }
            },
            messages: {
                include: { user: true },
                orderBy: { createdAt: 'asc' },
                take: 50
            },
            attendances: {
                where: { userId: session.user.id }
            },
            predictions: {
                where: { userId: session.user.id }
            }
        }
    })

    if (!match) {
        redirect("/dashboard")
    }

    const userAttendance = match.attendances[0]?.status || undefined
    const userPrediction = match.predictions[0]?.pick || undefined

    const chatMessages = match.messages.map((m: any) => ({
        id: m.id,
        userId: m.userId,
        userName: m.user.name || m.user.email,
        text: m.text,
        createdAt: m.createdAt.toISOString()
    }))

    const teamsPayload = {
        home: match.homeTeam?.name || match.externalHomeTeamName || "Home Team",
        away: match.awayTeam?.name || match.externalAwayTeamName || "Away Team"
    }

    return (
        <div className="min-h-screen bg-zinc-50 py-12 px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                    <div className="text-zinc-500 text-sm font-medium mb-1 uppercase tracking-wider">{match.league.name}</div>
                    <h1 className="text-2xl font-black text-zinc-900">Match Center</h1>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <MatchCenterUI
                            matchId={match.id}
                            initialEvents={match.events}
                            initialScore={{ home: match.homeScore, away: match.awayScore }}
                            teams={teamsPayload}
                        />
                    </div>

                    <div className="lg:col-span-1 space-y-6">
                        {match.status === "SCHEDULED" && (
                            <>
                                <AttendanceRSVP
                                    matchId={match.id}
                                    initialStatus={userAttendance}
                                />
                                <PredictionForm
                                    matchId={match.id}
                                    initialPick={userPrediction}
                                    teams={teamsPayload}
                                />
                            </>
                        )}

                        <MatchChat
                            matchId={match.id}
                            initialMessages={chatMessages}
                            currentUserId={session.user.id}
                            currentUserName={session.user.name || session.user.email!}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
