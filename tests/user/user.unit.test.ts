import InvalidEmailError from "@/domain/entities/errors/invalid-email";
import InvalidObjectError from "@/domain/entities/errors/invalid-object";
import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid";
import User from "@/domain/entities/user";
import { randomUUID } from "crypto";
import { describe, expect, test } from "vitest";
import CheckParams from "@/infra/controller/check-params";


describe("User entity", () => {
   let user: User
   let name = ""
   let email = ""

   test("creates a user", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `user@email.com`,
         interests: [`${randomUUID()}`]
      }

      user = User.create(input.name, input.email, input.interests)
      name = user.name
      email = user.email

      expect(user).not.toBeNull()
      expect(user.id).toBeDefined()
      expect(input.name).toEqual(user.name)
      expect(input.email).toEqual(user.email)
      expect(input.interests).toHaveLength(1)
   })

   test("updates a user", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `another@email.com`,
         interests: [`${randomUUID()}`]
      }

      user.build(input.name, input.email, input.interests)
      expect(input.name).not.toEqual(name)
      expect(input.email).not.toEqual(email)
   })

   test("rejects an invalid email when creating a user", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `anotheremail.com`,
         interests: [`${randomUUID()}`]
      }

      expect(() => User.create(input.name, input.email, input.interests)).toThrow(new InvalidEmailError())
   })

   test("rejects a user with an empty name", () => {
      const input = {
         name: "",
         email: `user@email.com`,
         interests: [`${randomUUID()}`]
      }

      expect(() => User.create(input.name, input.email, input.interests)).toThrow(new InvalidObjectError("Invalid name field content: set a name"))
   })

   test("rejects a user with an invalid email", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `user@emailcom`,
         interests: [`${randomUUID()}`]
      }

      expect(() => User.create(input.name, input.email, input.interests)).toThrow(new InvalidEmailError())
   })

   test("rejects a user with an invalid interest id", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `user@email.com`,
         interests: ["1"]
      }

      expect(() => User.create(input.name, input.email, input.interests)).toThrow(new InvalidUUIDError("Invalid interest id"))
   })

   test("rejects a user without interests", () => {
      const input = {
         name: `name${randomUUID().replaceAll("-", "")}`,
         email: `user@email.com`,
         interests: []
      }

      expect(() => User.create(input.name, input.email, input.interests)).toThrow(new InvalidUUIDError("Lack of interests"))
   })

   test("rejects an invalid uuid as a user id", () => {
      expect(() => CheckParams.validade("user", { id: "invalid id" })).toThrow(new InvalidUUIDError("Invalid user id"))
   })

   test("identifies uuid and email values as user parameters", () => {
      const id = randomUUID()
      expect(CheckParams.validade("user", { unique: id })).toEqual({ id })
      expect(CheckParams.validade("user", { unique: "user@email.com" })).toEqual({ email: "user@email.com" })
   })

   test("rejects invalid user and interest identifiers", () => {
      expect(() => CheckParams.validade("user", { unique: "user@email" })).toThrow(new InvalidEmailError())
      expect(() => CheckParams.validade("user", { unique: "" })).toThrow(new InvalidObjectError("Invalid parameter"))
      expect(() => CheckParams.validade("user", { name: "name." })).toThrow(new InvalidObjectError("Invalid user name"))
      expect(() => CheckParams.validade("user", { unique: "52-34524" })).toThrow(new InvalidUUIDError("Invalid user id"))
      expect(() => CheckParams.validade("interest", { unique: "11-111" })).toThrow(new InvalidUUIDError("Invalid interest id"))
   })
})