import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid"
import Util from "@/domain/entities/util"
import RepositoryFactory from "@/domain/factory/repository-factory"
import PostRepository from "@/domain/repository/post-repository"

type WhereUniqueInput = {
  id: string
}

export default class CheckPostId {
  postRepository: PostRepository

  constructor(private readonly repositoryFactory: RepositoryFactory) {
    this.postRepository = this.repositoryFactory.createPostRepository()
  }

  async execute(where: WhereUniqueInput): Promise<boolean> {
    if (where.id && !Util.validateUUID(where.id)) {
      throw new InvalidUUIDError("Invalid post id")
    }
    const postFound = await this.postRepository.check(where)
    return postFound ? true : false
  }
}
