import Interest from "@/domain/entities/interest"
import InterestRepository, { InterestWhereUniqueInput, InterestUpdateInput } from "@/domain/repository/interest-repository"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"

export default class InterestRepositoryDatabase implements InterestRepository {
  constructor(private readonly prismaClientAdapter: PrismaClientAdapter) { }

  async save(data: Interest): Promise<void> {
    await this.prismaClientAdapter.prismaClient.interest.create({
      data
    })
  }

  async list(ids?: string[]): Promise<Interest[]> {
    let interestsFound = []
    if (ids && ids.length > 0) {
      interestsFound = await this.prismaClientAdapter.prismaClient.interest.findMany({
        where: {
          id: {
            in: ids,
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    } else {
      interestsFound = await this.prismaClientAdapter.prismaClient.interest.findMany({
        orderBy: {
          createdAt: 'desc'
        }
      })
    }

    const interests: Interest[] = [];
    for (const data of interestsFound) {
      interests.push(new Interest(
        data.id,
        data.name,
        data.active,
        data.createdAt,
        data.updatedAt
      ));
    }
    return interests
  }

  async get(where: InterestWhereUniqueInput): Promise<Interest | null> {
    const interestFound = await this.prismaClientAdapter.prismaClient.interest.findUnique({
      where
    })
    if (interestFound)
      return new Interest(interestFound.id, interestFound.name, interestFound.active, interestFound.createdAt, interestFound.updatedAt)
    return null
  }

  async check(where: InterestWhereUniqueInput): Promise<boolean> {
    const interestFound = await this.prismaClientAdapter.prismaClient.interest.findUnique({
      where
    })
    return interestFound ? true : false
  }

  async update(params: { where: InterestWhereUniqueInput, data: InterestUpdateInput }): Promise<void> {
    const { where, data } = params
    await this.prismaClientAdapter.prismaClient.interest.update({
      where,
      data
    })
  }

  async delete(where: InterestWhereUniqueInput): Promise<void> {
    await this.prismaClientAdapter.prismaClient.interest.delete({
      where
    })
  }

}
