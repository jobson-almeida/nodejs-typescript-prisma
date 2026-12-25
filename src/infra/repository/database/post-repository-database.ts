import Post from "@/domain/entities/post"
import PostRepository, { PostUpdateInput, PostWhereUniqueInput } from "@/domain/repository/post-repository"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"

export default class PostRepositoryDatabase implements PostRepository {
  constructor(private readonly prismaClientAdapter: PrismaClientAdapter) { }

  async save(data: Post): Promise<void> {
    await this.prismaClientAdapter.prismaClient.post.create({
      data: {
        id: data.id,
        text: data.text,
        authorId: data.authorId
      }
    })
  }

  async list(): Promise<Post[]> {
    const postsFound = await this.prismaClientAdapter.prismaClient.post.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        text: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    const posts: Post[] = [];
    for (const data of postsFound) {
      posts.push(new Post(
        data.id,
        data.text,
        data.authorId!,
        data.createdAt,
        data.updatedAt
      ));
    }
    return posts
  }

  async get(where: PostWhereUniqueInput): Promise<Post | null> {
    const postFound = await this.prismaClientAdapter.prismaClient.post.findUnique({
      where,
      include: {
        author: true
      }
    })
    if (postFound)
      return new Post(
        postFound.id,
        postFound.text,
        postFound.authorId!,
        postFound.createdAt,
        postFound.updatedAt,
        postFound.author ?? undefined
      )
    return null
  }

  async check(where: PostWhereUniqueInput): Promise<boolean> {
    const postFound = await this.prismaClientAdapter.prismaClient.post.findUnique({
      where
    })
    return postFound ? true : false
  }

  async update(params: { where: PostWhereUniqueInput, data: PostUpdateInput }): Promise<void> {
    const { where, data } = params
    await this.prismaClientAdapter.prismaClient.post.update({
      where,
      data
    })
  }

  async delete(where: PostWhereUniqueInput): Promise<void> {
    await this.prismaClientAdapter.prismaClient.post.delete({
      where
    })
  }

}