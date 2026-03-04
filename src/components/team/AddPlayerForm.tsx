"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { addPlayerToTeam } from "@/server/actions/teamActions"

interface AddPlayerFormProps {
    teamId: string
}

export function AddPlayerForm({ teamId }: AddPlayerFormProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        formData.append("teamId", teamId)
        const result = await addPlayerToTeam(formData)

        if (result.error) {
            setError(result.error)
            setLoading(false)
        } else {
            window.location.reload()
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Register Player</CardTitle>
                <CardDescription>Add a new player profile to this team.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name</Label>
                            <Input id="firstName" name="firstName" placeholder="John" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input id="lastName" name="lastName" placeholder="Doe" required />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="shirtNumber">Shirt Number</Label>
                        <Input id="shirtNumber" name="shirtNumber" type="number" placeholder="10" />
                    </div>
                    {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Registering..." : "Add Player"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
