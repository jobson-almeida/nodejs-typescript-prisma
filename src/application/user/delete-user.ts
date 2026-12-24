import RepositoryFactory from "@/domain/factory/repository-factory";
import UserRepository, { UserWhereUniqueInput } from "@/domain/repository/user-repository";
import NotFoundError from "@/infra/http/errors/not-found-error";

export default class DeleteUser {
  userRepository: UserRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.userRepository = this.repositoryFactory.createUserRepository()
  }

  async execute(where: UserWhereUniqueInput): Promise<void> {
    const userFound = await this.userRepository.check(where)
    if (!userFound) throw new NotFoundError("User not found")
    await this.userRepository.delete(where)
  }
} 
