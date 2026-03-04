"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { inviteStaff } from "@/server/actions/teamActions"

interface StaffInviteFormProps {
    teamId: string
}

export function StaffInviteForm({ teamId }: StaffInviteFormProps) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        formData.append("teamId", teamId)
        const result = await inviteStaff(formData)

        if (result.error) {
            setError(result.error)
            setLoading(false)
        } else {
            setSuccess(true)
            setLoading(false)
            // We don't necessarily need to reload for staff as they might not be in the UI immediately
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Invite Staff</CardTitle>
                <CardDescription>Grant coach or admin access to this team by email.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="staff-email">Staff Email</Label>
                        <Input id="staff-email" name="email" type="email" placeholder="coach@example.com" required />
                    </div>
                    {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
                    {success && <p className="text-green-600 text-sm font-medium">Staff added successfully!</p>}
                    <Button type="submit" className="w-full" variant="outline" disabled={loading}>
                        {loading ? "Adding..." : "Add Staff"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}
