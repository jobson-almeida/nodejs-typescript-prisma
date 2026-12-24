import User from "../entities/user"

export type UserWhereUniqueInput =
  | { id: string; email?: never }
  | { id?: never; email: string }

export type UserUpdateInput = {
  name: string
  email: string
  interests: string[]
}

export default interface UserRepository {
  save(data: User): Promise<void>
  list(): Promise<User[]>
  get(where: UserWhereUniqueInput): Promise<User | null>
  check(where: UserWhereUniqueInput): Promise<boolean>
  update(params: { where: UserWhereUniqueInput, data: UserUpdateInput }): Promise<void>
  delete(where: UserWhereUniqueInput): Promise<void>
}
