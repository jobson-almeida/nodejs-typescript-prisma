import PrismaClientAdapter from "@/infra/database/prisma-client-adapter";
import CampaignRepositoryDatabase from "@/infra/repository/database/campaign-repository-database";
import { PostgreSqlContainer, StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, beforeEach, describe, } from "vitest";

describe("Campaign repository integration", () => {
    let container: StartedPostgreSqlContainer
    let adapter: PrismaClientAdapter
    let repository: CampaignRepositoryDatabase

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
        repository = new CampaignRepositoryDatabase(adapter)
    })

    beforeEach(async () => {
        await adapter.prismaClient.campaign.deleteMany()
    })

    afterAll(async () => {
        await adapter?.close()
        await container?.stop()
    })

})