import Post from "../entities/post"

export type PostWhereUniqueInput = {
  id: string
}

export type PostUpdateInput = {
  text: string
  authorId: string
}

export default interface PostRepository {
  save(data: Post): Promise<void>
  list(): Promise<Post[]>
  get(where: PostWhereUniqueInput): Promise<Post | null>
  check(where: PostWhereUniqueInput): Promise<boolean>
  update(params: { where: PostWhereUniqueInput, data: PostUpdateInput }): Promise<void>
  delete(where: PostWhereUniqueInput): Promise<void>
}