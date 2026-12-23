import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid"
import Util from "@/domain/entities/util"
import RepositoryFactory from "@/domain/factory/repository-factory"
import CampaignRepository from "@/domain/repository/campaign-repository"

type WhereUniqueInput = {
  id: string
}

export default class CheckCampaign {
  campaignRepository: CampaignRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.campaignRepository = this.repositoryFactory.createCampaignRepository()
  }

  async execute(where: WhereUniqueInput): Promise<boolean> {
    if (where.id && !Util.validateUUID(where.id)) {
      throw new InvalidUUIDError("Invalid campaign id")
    }
    const campaignFound = await this.campaignRepository.check(where)
    return campaignFound ? true : false
  }
}
