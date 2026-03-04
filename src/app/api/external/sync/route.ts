import { NextResponse } from "next/server"
import { syncExternalMatches } from "@/server/jobs/syncMatches"

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get("key")

    // Basic security for cron (should be an ENV var in production)
    if (key !== "internal_secret_sync_key") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const result = await syncExternalMatches()
        return NextResponse.json(result)
    } catch (error) {
        console.error("Sync Job Error:", error)
        return NextResponse.json({ error: "Sync failed" }, { status: 500 })
    }
}
