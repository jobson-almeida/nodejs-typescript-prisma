import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid"
import Util from "@/domain/entities/util"
import RepositoryFactory from "@/domain/factory/repository-factory"
import InterestRepository, { InterestWhereUniqueInput, InterestUpdateInput } from "@/domain/repository/interest-repository"
import InterestExistsError from "@/infra/http/errors/interest-exists"
import NotFoundError from "@/infra/http/errors/not-found-error"

export default class UpdateInterest {
  interestRepository: InterestRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.interestRepository = this.repositoryFactory.createInterestRepository()
  }

  async execute(params: { where: InterestWhereUniqueInput, data: InterestUpdateInput }): Promise<void> {
    const { id } = params.where
    const { name, active } = params.data

    if (id && !Util.validateUUID(id)) {
      throw new InvalidUUIDError("Invalid interest id")
    }

    const interestFound = await this.interestRepository.get(params.where)
    if (!interestFound) throw new NotFoundError("Interest not found")
    const interestNameFound = await this.interestRepository.get({ name })
    if (interestNameFound && interestNameFound.id !== id) throw new InterestExistsError()

    interestFound.build(name, active)
    const interest = { name: interestFound.name, active: interestFound?.active }

    await this.interestRepository.update({
      where: params.where,
      data: interest
    })
  }
}
