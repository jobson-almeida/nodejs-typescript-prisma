import InvalidObjectError from "./errors/invalid-object";
import crypto from "crypto";
import Util from "./util";
import InvalidUUIDError from "./errors/invalid-uuid";

type User = {
  id: string
  name: string
  email: string
  interests: string[]
  createdAt: Date
  updatedAt: Date
}

export default class Post {
  text: string
  authorId: string
  createdAt: Date
  updatedAt: Date
  author: User

  private validate(text: string, authorId: string) {
    if (!Util.validateString(text.trim()))
      throw new InvalidObjectError("Invalid text field content: set a text")

    if (!Util.validateUUID(authorId))
      throw new InvalidUUIDError("Invalid author id")
  }

  constructor(
    readonly id: string,
    text: string,
    authorId: string,
    createdAt?: Date,
    updatedAt?: Date,
    author?: User | undefined | null
  ) {
    this.validate(text, authorId)

    this.text = text.trim()
    this.authorId = authorId
    this.createdAt = createdAt!
    this.updatedAt = updatedAt!
    this.author = author!
  }

  static create(text: string, authorId: string) {
    const postId = crypto.randomUUID()
    return new Post(postId, text.trim(), authorId)
  }

  build(text: string, authorId: string) {
    this.validate(text, authorId)

    this.text = text
    this.authorId = authorId
  }
}
