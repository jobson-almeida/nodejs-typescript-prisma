import InvalidObjectError from "./errors/invalid-object"
import Util from "./util"
import { randomUUID } from "crypto";

export default class Interest {
  name: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;

  private validate(name: string, active: boolean) {
    if (!Util.validateString(name)) throw new InvalidObjectError("Invalid name field content: review name format")
    if (!Util.validateBoolean(active)) throw new InvalidObjectError("Invalid active field content: set true or false")
  }

  constructor(
    readonly id: string,
    name: string,
    active: boolean,
    createdAt?: Date,
    updatedAt?: Date
  ) {
    this.validate(name, active)

    this.name = name.trim()
    this.active = active
    this.createdAt = createdAt!
    this.updatedAt = updatedAt!
  }

  static create(name: string, active: boolean) {
    const interestId = randomUUID();
    return new Interest(interestId, name, active);
  }

  build(name: string, active: boolean) {
    this.validate(name, active)

    this.name = name
    this.active = active
  }
}
