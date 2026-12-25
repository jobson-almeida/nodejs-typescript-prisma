import axios from "axios"
import { randomUUID } from "crypto"
import { afterAll, beforeAll, describe, expect, test } from "vitest"


type CampaignResponse = {
  id: string
  name: string
  text: string
  interests: string[]
  startTime: string
  endTime: string
  status: boolean
}

describe("Campaign API", () => {
  const apiUrl = "http://localhost:4000"
  let campaignId = ""
  let interestId = ""

  const interestName = `interest${randomUUID().replaceAll("-", "")}`
  const campaignName = `campaign${randomUUID().replaceAll("-", "")}`
  const campaignText = `text${randomUUID().replaceAll("-", "")}`
  const startTime = new Date()
  const endTime = new Date(startTime.getTime() + 60_000)

  async function getCampaignByName(): Promise<CampaignResponse | undefined> {
    const response = await axios.get<CampaignResponse[]>(`${apiUrl}/campaigns`)
    return response.data.find((campaign) => campaign.name === campaignName)
  }

  async function deleteCampaign(id: string): Promise<void> {
    await axios.delete(`${apiUrl}/campaigns/${id}`, {
      validateStatus: (status) => status === 204 || status === 404,
    })
  }

  beforeAll(async () => {
    await axios.post(`${apiUrl}/interests`, {
      name: interestName,
      active: true,
    })

    const response = await axios.get(`${apiUrl}/interests/${encodeURIComponent(interestName)}`)
    interestId = response.data.id
  })

  test("creates a campaign", async () => {
    const response = await axios.post(`${apiUrl}/campaigns`, {
      name: campaignName,
      text: campaignText,
      interests: [interestId],
      startTime,
      endTime,
      status: true,
    })

    expect(response.status).toBe(201)

    const campaign = await getCampaignByName()
    if (!campaign) {
      throw new Error("Campaign created by the test was not found")
    }
    campaignId = campaign.id

    expect(campaign).toMatchObject({
      name: campaignName,
      text: campaignText,
      interests: [interestId],
      status: true,
    })
    expect(Date.parse(campaign.startTime)).not.toBeNaN()
    expect(Date.parse(campaign.endTime)).not.toBeNaN()
  })

  test("lists campaigns", async () => {
    const response = await axios.get<CampaignResponse[]>(`${apiUrl}/campaigns`)
    const campaign = response.data.find((item) => item.id === campaignId)

    expect(response.status).toBe(200)
    expect(campaign).toBeDefined()
    expect(campaign?.name).toBe(campaignName)
  })

  test("gets a campaign by id", async () => {
    const response = await axios.get<CampaignResponse>(`${apiUrl}/campaigns/${campaignId}`)

    expect(response.status).toBe(200)
    expect(response.data.id).toBe(campaignId)
  })

  test("returns 404 for an unknown campaign id", async () => {
    const response = await axios.get(`${apiUrl}/campaigns/1`, {
      validateStatus: (status) => status === 404,
    })

    expect(response.status).toBe(404)
  })

  test("updates a campaign", async () => {
    const updatedName = `updated_campaign${randomUUID().replaceAll("-", "")}`
    const updatedText = `updated_text${randomUUID().replaceAll("-", "")}`

    const response = await axios.put(`${apiUrl}/campaigns/${campaignId}`, {
      name: updatedName,
      text: updatedText,
      interests: [interestId],
      startTime,
      endTime,
      status: false,
    })

    expect(response.status).toBe(204)

    const updatedCampaign = await axios.get<CampaignResponse>(
      `${apiUrl}/campaigns/${campaignId}`,
    )
    expect(updatedCampaign.data).toMatchObject({
      name: updatedName,
      text: updatedText,
      interests: [interestId],
      status: false,
    })
  })

  test("deletes a campaign", async () => {
    const response = await axios.delete(`${apiUrl}/campaigns/${campaignId}`)

    expect(response.status).toBe(204)

    await expect(
      axios.get(`${apiUrl}/campaigns/${campaignId}`),
    ).rejects.toMatchObject({
      response: {
        status: 404,
      },
    })
  })

  afterAll(async () => {
    if (campaignId) {
      await deleteCampaign(campaignId)
    } else {
      const campaign = await getCampaignByName()
      if (campaign) {
        await deleteCampaign(campaign.id)
      }
    }

    if (interestId) {
      await axios.delete(`${apiUrl}/interests/${interestId}`, {
        validateStatus: (status) => status === 204 || status === 404,
      })
    }
  })
})
