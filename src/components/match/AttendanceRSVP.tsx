"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { submitAttendance } from "@/server/actions/engagementActions"
import { Check, X, HelpCircle } from "lucide-react"

interface AttendanceRSVPProps {
    matchId: string
    initialStatus?: string
}

export function AttendanceRSVP({ matchId, initialStatus }: AttendanceRSVPProps) {
    const [status, setStatus] = useState<string | null>(initialStatus || null)
    const [loading, setLoading] = useState(false)

    const handleStatusChange = async (newStatus: any) => {
        setLoading(true)
        const result = await submitAttendance(matchId, newStatus)
        if (!result.error) {
            setStatus(newStatus)
        }
        setLoading(false)
    }

    return (
        <Card className="border-none shadow-md bg-white">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg">Are you playing?</CardTitle>
                <CardDescription>Confirm your attendance for this fixture.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2">
                    <Button
                        variant={status === "CONFIRMED" ? "default" : "outline"}
                        className={`flex-1 gap-2 ${status === "CONFIRMED" ? 'bg-green-600 hover:bg-green-700' : ''}`}
                        onClick={() => handleStatusChange("CONFIRMED")}
                        disabled={loading}
                    >
                        <Check className="h-4 w-4" /> Yes
                    </Button>
                    <Button
                        variant={status === "DECLINED" ? "default" : "outline"}
                        className={`flex-1 gap-2 ${status === "DECLINED" ? 'bg-red-600 hover:bg-red-700' : ''}`}
                        onClick={() => handleStatusChange("DECLINED")}
                        disabled={loading}
                    >
                        <X className="h-4 w-4" /> No
                    </Button>
                    <Button
                        variant={status === "UNCERTAIN" ? "default" : "outline"}
                        className="flex-1 gap-2"
                        onClick={() => handleStatusChange("UNCERTAIN")}
                        disabled={loading}
                    >
                        <HelpCircle className="h-4 w-4" /> Maybe
                    </Button>
                </div>
                {status && (
                    <p className="text-xs text-center mt-3 text-zinc-500 font-medium italic">
                        Status: {status}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
