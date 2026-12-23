import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid"
import Util from "@/domain/entities/util"
import RepositoryFactory from "@/domain/factory/repository-factory"
import InterestRepository, { InterestWhereUniqueInput } from "@/domain/repository/interest-repository"

export default class CheckInterest {
  interestRepository: InterestRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.interestRepository = this.repositoryFactory.createInterestRepository()
  }

  async execute(where: InterestWhereUniqueInput): Promise<boolean> {
    if (where.id && !Util.validateUUID(where.id)) {
      throw new InvalidUUIDError("Invalid interest id")
    }
    const interestFound = await this.interestRepository.check(where)
    return interestFound ? true : false
  }
}
