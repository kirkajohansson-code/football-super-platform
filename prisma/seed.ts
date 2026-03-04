import { PrismaClient, Role, MatchStatus, PredictionPick } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('Start seeding...')

    // 1. Cleanup
    await prisma.prediction.deleteMany()
    await prisma.attendance.deleteMany()
    await prisma.matchMessage.deleteMany()
    await prisma.matchEvent.deleteMany()
    await prisma.match.deleteMany()
    await prisma.playerProfile.deleteMany()
    await prisma.teamMember.deleteMany()
    await prisma.team.deleteMany()
    await prisma.club.deleteMany()
    await prisma.league.deleteMany()
    await prisma.user.deleteMany()

    const passwordHash = await bcrypt.hash('password123', 10)

    // 2. Users
    const founder = await prisma.user.create({
        data: {
            email: 'founder@platform.com',
            name: 'Super Admin',
            role: Role.SUPER_ADMIN,
            passwordHash,
        },
    })

    const clubAdmin = await prisma.user.create({
        data: {
            email: 'admin@liverpool.com',
            name: 'Jurgen Admin',
            role: Role.CLUB_ADMIN,
            passwordHash,
        },
    })

    const playerUser = await prisma.user.create({
        data: {
            email: 'mo.sala@liverpool.com',
            name: 'Mohamed Player',
            role: Role.PLAYER,
            passwordHash,
        },
    })

    const fan = await prisma.user.create({
        data: {
            email: 'fan@football.com',
            name: 'Regular Fan',
            role: Role.FAN,
            passwordHash,
        },
    })

    // 3. League & Club
    const league = await prisma.league.create({
        data: { name: 'Premier League', isExternal: true, externalId: 'PL_SEED' }
    })

    const club = await prisma.club.create({
        data: {
            name: 'Liverpool FC',
            ownerId: clubAdmin.id,
            logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/1200px-Liverpool_FC.svg.png'
        }
    })

    // 4. Team & Roster
    const team = await prisma.team.create({
        data: {
            name: 'First Team',
            clubId: club.id,
            ageGroup: 'Senior'
        }
    })

    await prisma.playerProfile.create({
        data: {
            firstName: 'Mohamed',
            lastName: 'Salah',
            shirtNumber: 11,
            teamId: team.id,
            userId: playerUser.id
        }
    })

    // 5. Match
    const match = await prisma.match.create({
        data: {
            leagueId: league.id,
            homeTeamId: team.id,
            externalAwayTeamName: 'Manchester City',
            homeScore: 0,
            awayScore: 0,
            status: MatchStatus.SCHEDULED,
            startTime: new Date(Date.now() + 86400000), // Tomorrow
        }
    })

    // 6. Predictions
    await prisma.prediction.create({
        data: {
            userId: fan.id,
            matchId: match.id,
            pick: PredictionPick.HOME_WIN,
        }
    })

    console.log('Seeding finished.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
