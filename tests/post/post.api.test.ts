import axios from "axios"
import { randomUUID } from "crypto"
import { afterAll, beforeAll, describe, expect, test } from "vitest"

describe("Post API", () => {
    const apiUrl = "http://localhost:4000"
    let id = ""
    let text = `text${randomUUID().replaceAll("-", "")}`
    let idInterest = ""
    let idUser = ""
    let nameInterest = `name${randomUUID().replaceAll("-", "")}`
    let nameUser = `name${randomUUID().replaceAll("-", "")}`
    let emailUser = `post_user_${randomUUID().replaceAll("-", "")}@email.com`
    let authorId = ""

    beforeAll(async () => {
        const responseCreateInterest = await axios.post(`${apiUrl}/interests/`, { name: nameInterest, active: true })
        expect(responseCreateInterest.status).toBe(201)

        const responseInterest = await axios.get(`${apiUrl}/interests/`)
        expect(responseInterest.status).toBe(200)

        const interest = responseInterest.data.find(
            (item: { name: string }) => item.name === nameInterest
        )
        if (!interest) throw new Error(`Interest "${nameInterest}" was not created`)
        idInterest = interest.id

        const responseCreateUser = await axios.post(
            `${apiUrl}/users/`, {
            name: nameUser,
            email: emailUser,
            interests: [idInterest]
        })
        expect(responseCreateUser.status).toBe(201)

        const responseUser = await axios.get(`${apiUrl}/users/`)
        expect(responseUser.status).toBe(200)

        const user = responseUser.data.find(
            (item: { email: string }) => item.email === emailUser
        )
        if (!user) throw new Error(`User "${emailUser}" was not created`)
        idUser = user.id
        authorId = idUser
    })

    test("creates a new post", async () => {
        const response = await axios.post(`${apiUrl}/posts/`, { text, authorId })
        expect(response.status).toBe(201)

        const postsResponse = await axios.get(`${apiUrl}/posts/`)
        const createdPost = postsResponse.data.find(
            (item: { text: string }) => item.text === text
        )
        if (!createdPost) throw new Error(`Post "${text}" was not created`)
        id = createdPost.id
    });

    test("returns not found when the author id does not exist", async () => {
        const response = await axios({
            url: `${apiUrl}/posts/`,
            method: "post",
            data: {
                text,
                authorId: randomUUID()
            },
            validateStatus: function (status) {
                return status >= 400 && status < 500;
            },
        })
        expect(response.status).toBe(404)
    });

    test("rejects a post with empty text", async () => {
        const response = await axios({
            url: `${apiUrl}/posts/`,
            method: "post",
            data: {
                text: "",
                authorId
            },
            validateStatus: function (status) {
                return status >= 400 && status < 500;
            },
        })
        expect(response.status).toBe(400)
    });

    test("lists posts", async () => {
        const response = await axios.get(`${apiUrl}/posts/`)
        expect(response.status).toBe(200)
        expect(response.data.some((post: { id: string }) => post.id === id)).toBe(true)
    });

    test("gets a post by id", async () => {
        const response = await axios.get(`${apiUrl}/posts/${id}`)
        expect(response.status).toBe(200)
    });

    test("returns not found for an unknown post id", async () => {
        const response = await axios({
            url: `${apiUrl}/posts/${randomUUID()}`,
            method: "get",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 400 && status < 500;
            },
        })
        expect(response.status).toBe(404)
    });

    test("deletes a post by id", async () => {
        const response = await axios.delete(`${apiUrl}/posts/${id}`)
        expect(response.status).toBe(204)
    });

    test("returns not found when deleting an unknown post id", async () => {
        const response = await axios({
            url: `${apiUrl}/posts/${randomUUID()}`,
            method: "delete",
            responseType: "json",
            validateStatus: function (status) {
                return status >= 400 && status < 500;
            },
        })
        expect(response.status).toBe(404)
    });

    afterAll(async () => {
        if (idUser) {
            const deletedUser = await axios.delete(`${apiUrl}/users/${idUser}`)
            expect(deletedUser.status).toBe(204)
        }

        if (idInterest) {
            const deletedInterest = await axios.delete(`${apiUrl}/interests/${idInterest}`)
            expect(deletedInterest.status).toBe(204)
        }
    })
})