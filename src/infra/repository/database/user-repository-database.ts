import User from "@/domain/entities/user"
import UserRepository, { UserUpdateInput, UserWhereUniqueInput } from "@/domain/repository/user-repository"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"

export default class UserRepositoryDatabase implements UserRepository {
  constructor(private readonly prismaClientAdapter: PrismaClientAdapter
  ) { }

  async save(data: { id: string, name: string, email: string, interests: string[] }): Promise<void> {
    try {
      await this.prismaClientAdapter.prismaClient.user.create({
        data: {
          id: data.id,
          name: data.name,
          email: data.email,
          interests: data.interests
        }
      })
    } finally {
      this.prismaClientAdapter.close
    }
  }

  async list(): Promise<User[]> {
    try {
      const usersFound = await this.prismaClientAdapter.prismaClient.user.findMany({
        orderBy: {
          createdAt: 'desc'
        },
        select: {
          id: true,
          name: true,
          email: true,
          interests: true,
          createdAt: true,
          updatedAt: true
        },
      })

      const users: User[] = [];
      for (const data of usersFound) {
        users.push(new User(
          data.id,
          data.name,
          data.email,
          data.interests,
          undefined,
          data.createdAt,
          data.updatedAt
        ));
      }
      return users;
    } finally {
      this.prismaClientAdapter.close
    }
  }

  async get(where: UserWhereUniqueInput): Promise<User | null> {
    const userFound = await this.prismaClientAdapter.prismaClient.user.findUnique({
      where,
      include: {
        posts: {
          select: {
            id: true,
            text: true,
            authorId: true,
            createdAt: true,
            updatedAt: true
          }
        }
      }
    })
    if (userFound)
      return new User(
        userFound.id,
        userFound.name,
        userFound.email,
        userFound.interests,
        userFound.posts,
        userFound.createdAt,
        userFound.updatedAt
      )
    return null
  }

  async check(where: UserWhereUniqueInput): Promise<boolean> {
    const userFound = await this.prismaClientAdapter.prismaClient.user.findUnique({
      where
    })
    return userFound ? true : false
  }


  async update(params: { where: UserWhereUniqueInput, data: UserUpdateInput }): Promise<void> {
    const { where, data } = params
    await this.prismaClientAdapter.prismaClient.user.update({
      where,
      data
    })
  }

  async delete(where: UserWhereUniqueInput): Promise<void> {
    await this.prismaClientAdapter.prismaClient.user.delete({
      where
    })
  }
}