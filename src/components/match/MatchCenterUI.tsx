"use client"

import { useEffect, useState } from "react"
import { pusherClient } from "@/lib/pusher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EventType } from "@prisma/client"

interface MatchEvent {
    id: string
    type: EventType
    minute: number | null
    description: string | null
    player?: {
        firstName: string
        lastName: string
    } | null
}

interface MatchCenterProps {
    matchId: string
    initialEvents: MatchEvent[]
    initialScore: { home: number; away: number }
    teams: { home: string; away: string }
}

export function MatchCenterUI({ matchId, initialEvents, initialScore, teams }: MatchCenterProps) {
    const [events, setEvents] = useState<MatchEvent[]>(initialEvents)
    const [score, setScore] = useState(initialScore)

    useEffect(() => {
        const channel = pusherClient.subscribe(`presence-match-${matchId}`)

        channel.bind("MATCH_EVENT_NEW", (newEvent: MatchEvent) => {
            setEvents((prev) => [newEvent, ...prev])
            if (newEvent.type === "GOAL") {
                setScore(prev => ({ ...prev, home: prev.home + 1 })) // Simple increment for demo
            }
        })

        return () => {
            pusherClient.unsubscribe(`presence-match-${matchId}`)
        }
    }, [matchId])

    return (
        <div className="space-y-8">
            {/* Scoreboard */}
            <Card className="bg-zinc-900 text-white border-none shadow-2xl">
                <CardContent className="pt-8 pb-8">
                    <div className="flex justify-between items-center px-4 md:px-12">
                        <div className="text-center w-1/3">
                            <div className="h-16 w-16 bg-white/10 rounded-full mx-auto mb-2 flex items-center justify-center font-bold text-xl">
                                {teams.home[0]}
                            </div>
                            <h3 className="font-bold text-lg">{teams.home}</h3>
                        </div>

                        <div className="text-center w-1/3">
                            <div className="text-5xl font-black mb-1">{score.home} - {score.away}</div>
                            <div className="text-sm font-medium text-zinc-400 uppercase tracking-widest">LIVE</div>
                        </div>

                        <div className="text-center w-1/3">
                            <div className="h-16 w-16 bg-white/10 rounded-full mx-auto mb-2 flex items-center justify-center font-bold text-xl">
                                {teams.away[0]}
                            </div>
                            <h3 className="font-bold text-lg">{teams.away}</h3>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Timeline */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></span>
                    Live Timeline
                </h2>

                <div className="relative pl-8 border-l-2 border-zinc-200 space-y-8 py-4 ml-4">
                    {events.map((event) => (
                        <div key={event.id} className="relative">
                            <div className="absolute -left-[41px] top-1 bg-white border-2 border-zinc-200 h-4 w-4 rounded-full z-10"></div>
                            <div className="flex items-start gap-4">
                                <div className="text-sm font-bold text-zinc-400 w-8">{event.minute}'</div>
                                <div>
                                    <div className="font-bold text-zinc-900 flex items-center gap-2">
                                        {event.type.replace('_', ' ')}
                                        {event.type === "GOAL" && " ⚽"}
                                        {event.type === "YELLOW_CARD" && " 🟨"}
                                        {event.type === "RED_CARD" && " 🟥"}
                                    </div>
                                    <div className="text-sm text-zinc-500 leading-tight">
                                        {event.player ? `${event.player.firstName} ${event.player.lastName}` : event.description}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {events.length === 0 && (
                        <div className="text-zinc-400 italic">Waiting for kick-off...</div>
                    )}
                </div>
            </div>
        </div>
    )
}
