"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClub } from "@/server/actions/clubActions"

export function CreateClubForm() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(e.currentTarget)
        const result = await createClub(formData)

        if (result.error) {
            setError(result.error)
            setLoading(false)
        } else {
            // Reload the page to refresh the session and dashboard state
            window.location.reload()
        }
    }

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>Register Your Club</CardTitle>
                <CardDescription>Start managing your teams and players by creating your club profile.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="base-name">Club Name</Label>
                        <Input id="base-name" name="name" placeholder="e.g. London Rovers FC" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="logoUrl">Logo URL (Optional)</Label>
                        <Input id="logoUrl" name="logoUrl" placeholder="https://example.com/logo.png" />
                    </div>
                    {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Creating..." : "Create Club"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
