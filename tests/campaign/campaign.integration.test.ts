import InterestRepositoryDatabase from "@/infra/repository/database/interest-repository-database";
import CampaignRepositoryDatabase from "@/infra/repository/database/campaign-repository-database";
import { execFileSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { PostgreSqlContainer, StartedPostgreSqlContainer } from "@testcontainers/postgresql"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest"
import Interest from "@/domain/entities/interest"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"
import Campaign from "@/domain/entities/campaign";

describe("Campaign interestRepository integration", () => {
    let container: StartedPostgreSqlContainer
    let adapter: PrismaClientAdapter
    let interestRepository: InterestRepositoryDatabase
    let campaignRepository: CampaignRepositoryDatabase

    async function createInterest() {
        const interest = Interest.create(
            `name ${randomUUID().replaceAll("-", "")}`,
            true,
        )
        await interestRepository.save(interest)
        return interest
    }

    async function createCampaign(interests: Interest[]) {
        const startTime = new Date()
        const endTime = new Date(startTime.getTime() + 60_000)

        const campaign = Campaign.create(
            `name ${randomUUID().replaceAll("-", "")}`,
            `text ${randomUUID().replaceAll("-", "")}`,
            interests.map(({ id }) => id),
            startTime,
            endTime,
            true,
        )

        await campaignRepository.save(campaign)
        return campaign
    }

    async function updateCampaign(id: string, interests: Interest[]) {
        const startTime = new Date()
        const endTime = new Date(startTime.getTime() + 60_000)

        const campaign = {
            name: `name ${randomUUID().replaceAll("-", "")}`,
            text: `text ${randomUUID().replaceAll("-", "")}`,
            interests: interests.map(({ id }) => id),
            startTime,
            endTime,
            status: true
        }

        await campaignRepository.update({ where: { id }, data: campaign })
        return campaign
    }

    beforeAll(async () => {
        container = await new PostgreSqlContainer("postgres:17-alpine")
            .withDatabase("campaign_test")
            .withUsername("postgres")
            .withPassword("postgres")
            .start()

        process.env.DATABASE_URL = container.getConnectionUri()

        execFileSync("npx", ["prisma", "migrate", "deploy"], {
            cwd: process.cwd(),
            env: process.env,
            stdio: "pipe",
        })

        adapter = new PrismaClientAdapter()
        interestRepository = new InterestRepositoryDatabase(adapter)
        campaignRepository = new CampaignRepositoryDatabase(adapter)
    })

    beforeEach(async () => {
        await adapter.prismaClient.campaign.deleteMany()
        await adapter.prismaClient.interest.deleteMany()
    })

    afterAll(async () => {
        await adapter?.close()
        await container?.stop()
    })

    test("saves and lists a campaign", async () => {
        const newInterest = await createInterest()
        const interests = await interestRepository.list()
        const [interest] = interests
        expect(interests).toHaveLength(1)
        expect(interest.id).toBe(newInterest.id)

        const newCampaign = await createCampaign(interests)
        const campaigns = await campaignRepository.list()
        const [campaign] = campaigns

        expect(campaigns).not.toBeNull()
        expect(campaigns).toHaveLength(1)
        expect(campaign.id).not.toBeUndefined();
        expect(campaign.name).toBe(newCampaign.name);
        expect(campaign.text).toBe(newCampaign.text);
        expect(campaign.interests).toBeInstanceOf(Array);
        expect(campaign.interests[0]).toBe(newCampaign.interests[0]);
        expect(campaign.createdAt).not.toBeUndefined()
        expect(campaign.updatedAt).not.toBeUndefined()
    })

    test("gets a campaign by id", async () => {
        const interest = await createInterest()
        const campaign = await createCampaign([interest])
        const { id, name, text, interests, status } = campaign
        const campaignFound = await campaignRepository.get({ id })
        const interestFound = await interestRepository.get({ id: interests[0] })

        expect(await campaignRepository.check({ id })).toBe(true)
        expect(await interestRepository.check({ id: interests[0] })).toBe(true)
        expect(campaignFound).not.toBeNull()
        expect(interestFound).not.toBeNull()
        expect(campaignFound?.id).toBe(id)
        expect(interestFound?.id).toBe(interest.id)
        expect(campaignFound?.name).toBe(name)
        expect(campaignFound?.text).toBe(text)
        expect(campaignFound?.status).toBe(status)
    })

    test("returns null for an invalid campaign id", async () => {
        expect(await campaignRepository.get({ id: "1" })).toBeNull()
    })

    test("returns null for a random campaign id", async () => {
        expect(await campaignRepository.get({ id: randomUUID() })).toBeNull()
    })

    test("updates a campaign", async () => {
        const originalInterest = await createInterest()
        const campaign = await createCampaign([originalInterest])

        const updatedInterest = await createInterest()
        const newCampaign = await updateCampaign(campaign.id, [updatedInterest])

        const updatedCampaign = await campaignRepository.get({ id: campaign.id })
        expect(updatedCampaign?.name).toEqual(newCampaign.name)
        expect(updatedCampaign?.text).toEqual(newCampaign.text);
        expect(updatedCampaign?.interests).toEqual(newCampaign.interests);
        expect(updatedCampaign?.startTime).toEqual(newCampaign.startTime);
        expect(updatedCampaign?.endTime).toEqual(newCampaign.endTime);
        expect(updatedCampaign?.updatedAt).not.toEqual(campaign.updatedAt);
    })

})