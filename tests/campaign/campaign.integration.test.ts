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

    beforeAll(async () => {
        container = await new PostgreSqlContainer("postgres:17-alpine")
            //            .withDatabase("interest_test")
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

    test("saves and lists an campaign", async () => {
        const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)

        await interestRepository.save(interest)

        const interests = await interestRepository.list()
        expect(interests).toHaveLength(1)
        expect(interests[0].id).toBe(interest.id)

        const now = new Date(Date.now())
        const numberOfMlSeconds = now.getTime();
        const addMlSeconds = (1 * 60) * 1000;
        const after = new Date(numberOfMlSeconds + addMlSeconds);
        const newName = `name ${randomUUID().replaceAll("-", "")}`
        const newText = `text ${randomUUID().replaceAll("-", "")}`

        const newCampaign = Campaign.create(newName, newText, [`${interest.id}`], now, after, true)
        await campaignRepository.save(newCampaign)

        const campaignsFound = await campaignRepository.list()
        const [campaign] = campaignsFound

        expect(campaignsFound).not.toBeNull()
        expect(campaignsFound).toHaveLength(1)
        expect(campaign.id).not.toBeUndefined();
        expect(newName).toBe(campaign.name);
        expect(newText).toBe(campaign.text);
        expect(campaign.interests).toBeInstanceOf(Array);
        expect(campaign.createdAt).not.toBeUndefined()
        expect(campaign.updatedAt).not.toBeUndefined()
    })

})