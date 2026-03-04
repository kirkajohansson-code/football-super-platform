"use client"

import { useState, useEffect, useRef } from "react"
import { pusherClient } from "@/lib/pusher"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

import { postMatchMessage } from "@/server/actions/chatActions"

interface Message {
    id: string
    userId: string
    userName: string
    text: string
    createdAt: string
}

interface MatchChatProps {
    matchId: string
    initialMessages: Message[]
    currentUserId: string
    currentUserName: string
}

export function MatchChat({ matchId, initialMessages, currentUserId, currentUserName }: MatchChatProps) {
    const [messages, setMessages] = useState<Message[]>(initialMessages)
    const [inputValue, setInputValue] = useState("")
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const channel = pusherClient.subscribe(`presence-match-${matchId}`)

        channel.bind("MATCH_CHAT_SYNC", (message: Message) => {
            setMessages((prev) => [...prev, message])
        })

        return () => {
            pusherClient.unsubscribe(`presence-match-${matchId}`)
        }
    }, [matchId])

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!inputValue.trim()) return

        const text = inputValue
        setInputValue("")

        const result = await postMatchMessage(matchId, text)
        if (result.error) {
            console.error(result.error)
        }
    }

    return (
        <div className="flex flex-col h-[500px] bg-white rounded-lg shadow-sm border border-zinc-200 overflow-hidden">
            <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex justify-between items-center">
                <h3 className="font-bold text-zinc-900">Match Chat</h3>
            </div>

            <ScrollArea ref={scrollRef} className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex flex-col ${msg.userId === currentUserId ? 'items-end' : 'items-start'}`}>
                            <span className="text-[10px] text-zinc-400 mb-1 px-1 uppercase tracking-tight font-bold">{msg.userName}</span>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${msg.userId === currentUserId
                                ? 'bg-blue-600 text-white rounded-tr-none'
                                : 'bg-zinc-100 text-zinc-900 rounded-tl-none'
                                }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {messages.length === 0 && (
                        <div className="text-center text-zinc-400 text-sm mt-8">No messages yet. Send one!</div>
                    )}
                </div>
            </ScrollArea>

            <form onSubmit={handleSend} className="p-4 bg-zinc-50 border-t border-zinc-200 flex gap-2">
                <Input
                    placeholder="Type a message..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="bg-white border-zinc-200 focus-visible:ring-blue-600 rounded-full px-4"
                />
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 rounded-full px-6">Send</Button>
            </form>
        </div>
    )
}
