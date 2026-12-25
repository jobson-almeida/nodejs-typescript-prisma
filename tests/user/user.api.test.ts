import axios from "axios";
import { randomUUID } from "crypto";
import { afterAll, beforeAll, describe, expect, test } from "vitest";


describe("User API", () => {
    let id = ""
    let name = ""
    const email = `user_${randomUUID().replaceAll("-", "")}@email.com`
    let idInterest = ""

    beforeAll(async () => {
        await axios({
            url: "http://localhost:4000/interests/",
            method: "post",
            responseType: "json",
            data: {
                name: `name${randomUUID().replaceAll("-", "")}`,
                active: true
            },
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })

        const responseInterest = await axios({
            url: "http://localhost:4000/interests/",
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        const [interest] = responseInterest.data
        if (interest) {
            idInterest = interest.id
        }
    })

    test("creates a new user", async () => {
        const response = await axios({
            url: "http://localhost:4000/users/",
            method: "post",
            data: {
                name: `name${randomUUID().replaceAll("-", "")}`,
                email,
                interests: [`${idInterest}`]
            },
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        expect(response.status).toBe(201)
    });

    test("lists users", async () => {
        const response = await axios({
            url: "http://localhost:4000/users/",
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        const user = response.data.find((item: { email: string }) => item.email === email)
        if (!user) throw new Error("User created by the test was not found")
        id = user.id
        name = user.name
        expect(response.status).toBe(200)
    })

    test("gets a user by id", async () => {
        const response = await axios({
            url: `http://localhost:4000/users/${id}`,
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        expect(response.status).toBe(200)
    })

    test("returns not found for an unknown user id", async () => {
        const response = await axios({
            url: `http://localhost:4000/users/${randomUUID()}`,
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 400 && status <= 500;
            },
        })
        expect(response.status).toBe(404)
    })

    test("gets a user by email", async () => {
        const response = await axios({
            url: `http://localhost:4000/users/${email}`,
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        expect(response.status).toBe(200)
    })

    test("updates a user", async () => {
        const response = await axios({
            url: `http://localhost:4000/users/${id}`,
            method: "put",
            data: {
                name: `name${randomUUID().replaceAll("-", "")}`,
                email,
                interests: [`${idInterest}`]
            },
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        expect(response.status).toBe(204)
    });

    test("deletes a user by id", async () => {
        const responseUser = await axios({
            url: `http://localhost:4000/users/${id}`,
            method: "delete",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 200 && status < 299;
            },
        })
        expect(responseUser.status).toBe(204)
    });

    test("rejects deletion with an invalid user id", async () => {
        const response = await axios({
            url: 'http://localhost:4000/users/1',
            method: "delete",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 400 && status <= 500;
            },
        })
        expect(response.status).toBe(400)
    });

    afterAll(async () => {
        if (idInterest) {
            const response = await axios({
                url: `http://localhost:4000/interests/${idInterest}`,
                method: "delete",
                responseType: "json",
                validateStatus: function (status) {
                    return status >= 200 && status < 299;
                },
            })
            expect(response.status).toBe(204)
        }

    })

})