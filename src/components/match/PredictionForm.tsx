"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { submitPrediction } from "@/server/actions/predictionActions"
import { Trophy } from "lucide-react"

interface PredictionFormProps {
    matchId: string
    initialPick?: string
    teams: { home: string; away: string }
}

export function PredictionForm({ matchId, initialPick, teams }: PredictionFormProps) {
    const [pick, setPick] = useState<string | null>(initialPick || null)
    const [loading, setLoading] = useState(false)

    const handlePick = async (newPick: any) => {
        setLoading(true)
        const result = await submitPrediction(matchId, newPick)
        if (!result.error) {
            setPick(newPick)
        }
        setLoading(false)
    }

    return (
        <Card className="bg-gradient-to-br from-zinc-800 to-zinc-950 text-white border-none">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-yellow-500" />
                    Predict the Winner
                </CardTitle>
                <CardDescription className="text-zinc-400">Earn points for correct picks!</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-2">
                    <Button
                        variant={pick === "HOME_WIN" ? "default" : "secondary"}
                        className={`w-full justify-between px-4 h-12 ${pick === "HOME_WIN" ? 'bg-blue-600' : 'bg-white/5'}`}
                        onClick={() => handlePick("HOME_WIN")}
                        disabled={loading}
                    >
                        <span>{teams.home}</span>
                        <span className="text-xs opacity-50">Win</span>
                    </Button>

                    <Button
                        variant={pick === "DRAW" ? "default" : "secondary"}
                        className={`w-full justify-between px-4 h-12 ${pick === "DRAW" ? 'bg-blue-600' : 'bg-white/5'}`}
                        onClick={() => handlePick("DRAW")}
                        disabled={loading}
                    >
                        <span>Draw</span>
                        <span className="text-xs opacity-50">X</span>
                    </Button>

                    <Button
                        variant={pick === "AWAY_WIN" ? "default" : "secondary"}
                        className={`w-full justify-between px-4 h-12 ${pick === "AWAY_WIN" ? 'bg-blue-600' : 'bg-white/5'}`}
                        onClick={() => handlePick("AWAY_WIN")}
                        disabled={loading}
                    >
                        <span>{teams.away}</span>
                        <span className="text-xs opacity-50">Win</span>
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
