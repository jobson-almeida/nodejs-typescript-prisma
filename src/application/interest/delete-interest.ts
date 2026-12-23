import RepositoryFactory from "@/domain/factory/repository-factory";
import InterestRepository, { InterestWhereUniqueInput } from "@/domain/repository/interest-repository";
import NotFoundError from "@/infra/http/errors/not-found-error";

export default class DeleteInterest {
  interestRepository: InterestRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.interestRepository = this.repositoryFactory.createInterestRepository()
  }

  async execute(where: InterestWhereUniqueInput): Promise<void> {
    const interestFound = await this.interestRepository.check(where)
    if (!interestFound) throw new NotFoundError("Interest not found")
    await this.interestRepository.delete(where)
  }
} 
