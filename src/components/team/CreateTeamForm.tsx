"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createTeam } from "@/server/actions/clubActions"

interface CreateTeamFormProps {
    clubId: string
}

export function CreateTeamForm({ clubId }: CreateTeamFormProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        formData.append("clubId", clubId)
        const result = await createTeam(formData)

        if (result.error) {
            setError(result.error)
            setLoading(false)
        } else {
            window.location.reload()
        }
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Add a Team</CardTitle>
                <CardDescription>Create a new competitive or academy team for your club.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="team-name">Team Name</Label>
                        <Input id="team-name" name="name" placeholder="e.g. U18 Reserves" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ageGroup">Age Group / Level</Label>
                        <Input id="ageGroup" name="ageGroup" placeholder="e.g. U18, First Team, Academy" />
                    </div>
                    {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Adding..." : "Add Team"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
