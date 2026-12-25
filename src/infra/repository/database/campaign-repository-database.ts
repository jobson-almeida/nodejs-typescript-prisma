import Campaign from "@/domain/entities/campaign"
import CampaignRepository, { CampaignUpdateInput, CampaignWhereUniqueInput } from "@/domain/repository/campaign-repository"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"

export default class CampaignRepositoryDatabase implements CampaignRepository {
  constructor(private readonly prismaClientAdapter: PrismaClientAdapter) { }

  async save(data: Campaign): Promise<void> {
    await this.prismaClientAdapter.prismaClient.campaign.create({
      data
    })
  }

  async list(): Promise<Campaign[]> {
    const campaignsFound = await this.prismaClientAdapter.prismaClient.campaign.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    const campaigns: Campaign[] = []
    for (const data of campaignsFound) {
      campaigns.push(
        new Campaign(
          data.id,
          data.name,
          data.text,
          data.interests,
          data.startTime,
          data.endTime,
          data.status,
          data.createdAt,
          data.updatedAt
        ))
    }
    return campaigns
  }

  async get(where: CampaignWhereUniqueInput): Promise<Campaign | null> {
    const campaignFound = await this.prismaClientAdapter.prismaClient.campaign.findUnique({
      where
    })
    return campaignFound && new Campaign(
      campaignFound.id,
      campaignFound.name,
      campaignFound.text,
      campaignFound.interests,
      campaignFound.startTime,
      campaignFound.endTime,
      campaignFound.status,
      campaignFound.createdAt,
      campaignFound.updatedAt)
  }

  async check(where: CampaignWhereUniqueInput): Promise<boolean> {
    const campaignFound = await this.prismaClientAdapter.prismaClient.campaign.findUnique({
      where
    })
    return campaignFound ? true : false
  }

  async update(params: { where: CampaignWhereUniqueInput, data: CampaignUpdateInput }): Promise<void> {
    const { where, data } = params
    await this.prismaClientAdapter.prismaClient.campaign.update({
      where,
      data
    })
  }

  async delete(where: CampaignWhereUniqueInput): Promise<void> {
    await this.prismaClientAdapter.prismaClient.campaign.delete({
      where
    })
  }
}