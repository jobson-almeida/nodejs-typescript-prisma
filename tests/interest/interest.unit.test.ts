import InvalidObjectError from "@/domain/entities/errors/invalid-object"
import Interest from "@/domain/entities/interest"
import { randomUUID } from "crypto"
import { describe, test, expect } from "vitest"

describe("Interest entity", () => {
  test("creates an interest", () => {
    const input = {
      name: `interest${randomUUID().replaceAll("-", "")}`,
      active: true
    }
    const interest = Interest.create(input.name, input.active)

    expect(interest.name).toEqual(input.name)
    expect(interest.active).toBeTruthy()
    expect(interest.id).not.toBeUndefined()
    expect(interest.createdAt).toBeUndefined()
    expect(interest.updatedAt).toBeUndefined()
  })

  test("rejects an interest with an empty name", () => {
    const input = {
      name: "",
      active: true
    }
    expect(() => Interest.create(input.name, input.active)).toThrow(new InvalidObjectError("Invalid name field content: review name format"))
  })

  test("rejects an interest name containing double spaces", () => {
    const input = {
      name: "new  interest",
      active: true
    }
    expect(() => Interest.create(input.name, input.active)).toThrow(new InvalidObjectError("Invalid name field content: review name format"))
  })

})