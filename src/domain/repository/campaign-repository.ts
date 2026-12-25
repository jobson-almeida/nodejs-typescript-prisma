import Campaign from "../entities/campaign"


export type CampaignWhereUniqueInput = {
  id: string
}

export type CampaignUpdateInput = {
  name?: string,
  text?: string,
  interests?: string[],
  startTime?: Date,
  endTime?: Date,
  status?: boolean
}

export default interface CampaignRepository {
  save(data: Campaign): Promise<void>
  list(): Promise<Campaign[]>
  get(where: CampaignWhereUniqueInput): Promise<Campaign | null>
  check(where: CampaignWhereUniqueInput): Promise<boolean>
  update(params: { where: CampaignWhereUniqueInput, data: CampaignUpdateInput }): Promise<void>
  delete(where: CampaignWhereUniqueInput): Promise<void>
}