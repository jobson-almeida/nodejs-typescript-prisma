import InvalidObjectError from "@/domain/entities/errors/invalid-object";
import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid";
import Post from "@/domain/entities/post";
import { randomUUID } from "crypto";
import { describe, expect, test } from "vitest";

describe("Post entity", () => {
    let text = ""
    let authorId = ""
    let post: Post

    test("creates a post", () => {
        const input = {
            text: `text ${randomUUID().replaceAll("-", "")}`,
            authorId: `${randomUUID()}`
        }

        post = Post.create(input.text, input.authorId)
        text = post.text
        authorId = post.authorId

        expect(post).not.toBeNull()
        expect(post.id).toBeDefined()
        expect(input.text).toEqual(post.text)
        expect(input.authorId).toEqual(post.authorId)
    })

    test("updates a post", () => {
        const input = {
            text: `text ${randomUUID().replaceAll("-", "")}`,
            authorId: `${randomUUID()}`
        }

        post.build(input.text, input.authorId)
        expect(input.text).not.toEqual(text)
        expect(input.authorId).not.toEqual(authorId)
    })

    test("rejects a post with empty text", () => {
        const input = {
            text: "",
            authorId: `${randomUUID()}`
        }

        expect(() => Post.create(input.text, input.authorId)).toThrow(new InvalidObjectError("Invalid text field content: set a text"))
    })

    test("rejects a post with an empty author id", () => {
        const input = {
            text: `text ${randomUUID().replaceAll("-", "")}`,
            authorId: ""
        }

        expect(() => Post.create(input.text, input.authorId)).toThrow(new InvalidUUIDError("Invalid author id"))
    })

})