import RepositoryFactory from "@/domain/factory/repository-factory"
import UserRepository, { UserWhereUniqueInput } from "@/domain/repository/user-repository"

export default class CheckUser {
  userRepository: UserRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.userRepository = this.repositoryFactory.createUserRepository()
  }

  async execute(where: UserWhereUniqueInput): Promise<boolean> {
    const userFound = await this.userRepository.check(where)
    return userFound ? true : false
  }
}
