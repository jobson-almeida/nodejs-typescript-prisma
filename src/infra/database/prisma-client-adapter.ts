import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

export default class PrismaClientAdapter {
  prismaClient: PrismaClient

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    })
    this.prismaClient = new PrismaClient({ adapter })
  }

  async close(): Promise<void> {
    return await this.prismaClient.$disconnect()
  }
}