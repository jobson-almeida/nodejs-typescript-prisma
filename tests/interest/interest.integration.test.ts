import { execFileSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { PostgreSqlContainer, StartedPostgreSqlContainer } from "@testcontainers/postgresql"
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest"
import Interest from "@/domain/entities/interest"
import PrismaClientAdapter from "@/infra/database/prisma-client-adapter"
import InterestRepositoryDatabase from "@/infra/repository/database/interest-repository-database"

describe("Interest repository integration", () => {
  let container: StartedPostgreSqlContainer
  let adapter: PrismaClientAdapter
  let repository: InterestRepositoryDatabase

  beforeAll(async () => {
    container = await new PostgreSqlContainer("postgres:17-alpine")
      .withDatabase("interest_test")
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
    repository = new InterestRepositoryDatabase(adapter)
  })

  beforeEach(async () => {
    await adapter.prismaClient.interest.deleteMany()
  })

  afterAll(async () => {
    await adapter?.close()
    await container?.stop()
  })

  test("saves and lists an interest", async () => {
    const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)

    await repository.save(interest)

    const interests = await repository.list()
    expect(interests).toHaveLength(1)
    expect(interests[0].id).toBe(interest.id)
  })

  test("gets and checks an interest by id or name", async () => {
    const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
    await repository.save(interest)

    const { id, name } = interest

    expect(await repository.check({ id })).toBe(true)
    expect(await repository.check({ name })).toBe(true)
    expect(await repository.get({ id })).not.toBeNull()
    expect((await repository.get({ name }))?.name).toBe(name)
  })

  test("updates an interest", async () => {
    const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
    await repository.save(interest)
    const { id } = interest

    await repository.update({
      where: { id },
      data: { name: `updated ${randomUUID().replaceAll("-", "")}`, active: false },
    })

    const updated = await repository.get({ id })
    expect(updated?.active).toBe(false)
  })

  test("deletes an interest", async () => {
    const interest = Interest.create(`name ${randomUUID().replaceAll("-", "")}`, true)
    await repository.save(interest)
    const { id } = interest

    await repository.delete({ id })

    expect(await repository.get({ id })).toBeNull()
  })

  test("rejects a duplicate name", async () => {
    const name = `name ${randomUUID().replaceAll("-", "")}`
    await repository.save(Interest.create(name, true))

    await expect(repository.save(Interest.create(name, false))).rejects.toBeDefined()
  })
})

