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

    test('Should get campaign from id', async () => {
        const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
        await interestRepository.save(interest)

        const now = new Date(Date.now())
        const numberOfMlSeconds = now.getTime();
        const addMlSeconds = (1 * 60) * 1000;
        const after = new Date(numberOfMlSeconds + addMlSeconds);
        const newName = `name ${randomUUID().replaceAll("-", "")}`
        const newText = `text ${randomUUID().replaceAll("-", "")}`

        const campaign = Campaign.create(newName, newText, [`${interest.id}`], now, after, true)
        await campaignRepository.save(campaign)

        const { id, name, text, interests, status } = campaign

        expect(await campaignRepository.check({ id })).toBe(true)
        expect(await interestRepository.check({ id: interests[0] })).toBe(true)
        expect(await campaignRepository.get({ id })).not.toBeNull()
        expect(await interestRepository.get({ id: interests[0] })).not.toBeNull()
        expect((await campaignRepository.get({ id }))?.id).toBe(id)
        expect((await interestRepository.get({ id: interests[0] }))?.id).toBe(interest.id)
        expect((await campaignRepository.get({ id }))?.name).toBe(name)
        expect((await campaignRepository.get({ id }))?.text).toBe(text)
        expect((await campaignRepository.get({ id }))?.status).toBe(status)
    })

    test('Should not get campaign from invalid id', async () => {
        expect(await campaignRepository.get({ id: "1" })).toBeNull()
    })

    test('Should not get campaign from id', async () => {
        expect(await campaignRepository.get({ id: randomUUID() })).toBeNull()
    })

    test('It should update an campaign', async () => {
        const interest_1 = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
        await interestRepository.save(interest_1)
        const interest_2 = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
        await interestRepository.save(interest_2)

        let startTime = new Date(Date.now())
        let numberOfMlSeconds = startTime.getTime();
        const addMlSeconds = (1 * 60) * 1000;
        let endTime = new Date(numberOfMlSeconds + addMlSeconds);
        const oldName = `name ${randomUUID().replaceAll("-", "")}`
        const oldText = `text ${randomUUID().replaceAll("-", "")}`

        const campaign = Campaign.create(oldName, oldText, [`${interest_1.id}`], startTime, endTime, true)
        await campaignRepository.save(campaign)

        startTime = new Date(Date.now())
        numberOfMlSeconds = startTime.getTime();
        endTime = new Date(numberOfMlSeconds + addMlSeconds);

        const newCampaign = {
            name: `name ${randomUUID().replaceAll("-", "")}`,
            text: `text ${randomUUID().replaceAll("-", "")}`,
            interests: [`${interest_2.id}`],
            startTime,
            endTime,
            status: true
        }

        await campaignRepository.update({ where: { id: campaign.id }, data: newCampaign })
        const updatedCampaign = await campaignRepository.get({ id: campaign.id })
        expect(campaign.name).not.toEqual(updatedCampaign?.id)
        expect(campaign.text).not.toEqual(updatedCampaign?.text);
        expect(campaign.interests).not.toEqual(updatedCampaign?.interests);
        expect(campaign.startTime).not.toEqual(updatedCampaign?.startTime);
        expect(campaign.endTime).not.toEqual(updatedCampaign?.endTime);
        expect(campaign.updatedAt).not.toEqual(updatedCampaign?.updatedAt);
    })

})