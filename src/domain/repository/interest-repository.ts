import Interest from "../entities/interest"

export type InterestWhereUniqueInput =
  | { id: string; name?: never }
  | { id?: never; name: string }

export type InterestUpdateInput = {
  name: string
  active: boolean
}

export default interface InterestRepository {
  save(data: Interest): Promise<void>
  list(where?: Array<string>): Promise<Interest[]>
  get(where: InterestWhereUniqueInput): Promise<Interest | null>
  check(where: InterestWhereUniqueInput): Promise<boolean>
  update(params: { where: InterestWhereUniqueInput, data: InterestUpdateInput }): Promise<void>
  delete(where: InterestWhereUniqueInput): Promise<void>
}