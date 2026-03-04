import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Player {
    id: string
    firstName: string
    lastName: string
    shirtNumber: number | null
}

interface PlayerListProps {
    players: Player[]
}

export function PlayerList({ players }: PlayerListProps) {
    return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[80px]">No.</TableHead>
                        <TableHead>Full Name</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {players.map((player) => (
                        <TableRow key={player.id}>
                            <TableCell className="font-bold text-lg text-blue-600">
                                {player.shirtNumber || '--'}
                            </TableCell>
                            <TableCell>
                                {player.firstName} {player.lastName}
                            </TableCell>
                            <TableCell className="text-right">
                                <button className="text-xs text-gray-400 hover:text-blue-600 underline">View Card</button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {players.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center py-8 text-gray-500 italic">
                                No players registered yet.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
