import InvalidEmailError from "./errors/invalid-email"
import InvalidObjectError from "./errors/invalid-object"
import InvalidUUIDError from "./errors/invalid-uuid"
import Util from "./util"
import { randomUUID } from "crypto"

type Post = {
  id: string
  text: string
  authorId?: string | null | undefined
  createdAt: Date
  updatedAt: Date
}

export default class User {

  name: string
  email: string
  interests: string[]
  posts: Post[]
  createdAt: Date
  updatedAt: Date

  constructor(
    readonly id: string,
    name: string,
    email: string,
    interests: string[],
    posts?: Post[] | null | undefined,
    createdAt?: Date,
    updatedAt?: Date,
  ) {
    if (!posts || posts === undefined) {
      this.name = name
      this.email = email
      this.interests = interests
      this.createdAt = createdAt!
      this.updatedAt = updatedAt!
    } else {
      this.name = name
      this.email = email
      this.interests = interests
      this.posts = posts!
      this.createdAt = createdAt!
      this.updatedAt = updatedAt!
    }

    if (!Util.validateUUID(id)) throw new InvalidUUIDError("Invalid user id")
    if (!Util.validateString(name)) {
      throw new InvalidObjectError("Invalid name field content: set a name")
    }

    if (!Util.validateEmail(email)) {
      throw new InvalidEmailError()
    }

    if (!interests || interests.length === 0) {
      throw new InvalidUUIDError("Lack of interests")
    }

    for (const interestId of interests) {
      if (!Util.validateUUID(interestId)) {
        throw new InvalidUUIDError("Invalid interest id")
      }
    }
  }

  static create(name: string, email: string, interests: string[]) {
    const userId = randomUUID();
    return new User(userId, name, email, interests);
  }

  public build(name: string, email: string, interests: string[]) {
    if (!Util.validateString(name)) {
      throw new InvalidObjectError("Invalid name field content: set a name")
    }

    if (!Util.validateEmail(email)) {
      throw new InvalidEmailError()
    }

    if (!interests || interests.length === 0) {
      throw new InvalidUUIDError("Lack of interests")
    }

    for (const interestId of interests) {
      if (!Util.validateUUID(interestId)) {
        throw new InvalidUUIDError("Invalid interest id")
      }
    }

    this.name = name
    this.email = email
    this.interests = interests
  }
}
