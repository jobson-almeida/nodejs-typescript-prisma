import InvalidEmailError from "./errors/invalid-email"
import InvalidObjectError from "./errors/invalid-object"
import InvalidUUIDError from "./errors/invalid-uuid"
import Util from "./util"
import { randomUUID } from "crypto"

type Post = {
  id: string
  text: string
  authorId: string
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

  private validate(name: string, email: string, interests: string[]) {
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

  constructor(
    readonly id: string,
    name: string,
    email: string,
    interests: string[],
    posts?: Post[] | null | undefined,
    createdAt?: Date,
    updatedAt?: Date,
  ) {
    this.validate(name, email, interests)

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
  }

  static create(name: string, email: string, interests: string[]) {
    const userId = randomUUID();
    return new User(userId, name, email, interests);
  }

  public build(name: string, email: string, interests: string[]) {
    this.validate(name, email, interests)

    this.name = name
    this.email = email
    this.interests = interests
  }
}
