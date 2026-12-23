import InvalidEmailError from "@/domain/entities/errors/invalid-email"
import InvalidObjectError from "@/domain/entities/errors/invalid-object"
import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid"
import CheckParams from "@/infra/controller/check-params"
import { randomUUID } from "crypto"
import { describe, expect, test } from "vitest"

describe("CheckParams unit", () => {
  test("Should validate unique id", () => {
    const id = randomUUID()

    expect(CheckParams.validade("user", { unique: id })).toEqual({ id })
  })

  test("Should validate unique email", () => {
    const email = "user@email.com"

    expect(CheckParams.validade("user", { unique: email })).toEqual({ email })
  })

  test("Should validate unique name", () => {
    expect(CheckParams.validade("interest", { unique: "new interest" })).toEqual({
      name: "new interest"
    })
  })

  test("Should reject invalid email", () => {
    expect(() => CheckParams.validade("user", { unique: "user@" })).toThrow(
      new InvalidEmailError()
    )
  })

  test("Should reject invalid name", () => {
    expect(() => CheckParams.validade("interest", { unique: " new interest" })).toThrow(
      new InvalidObjectError("Invalid interest name")
    )
  })

  test("Should reject invalid id", () => {
    expect(() => CheckParams.validade("interest", { unique: "111-11" })).toThrow(
      new InvalidUUIDError("Invalid interest id")
    )
  })

  test("Should reject malformed uuid", () => {
    expect(() => CheckParams.validade("interest", {
      unique: "55c133bd-573c-4297-bde9-57dcc41694c"
    })).toThrow(new InvalidUUIDError("Invalid interest id"))
  })
})
