import InvalidEmailError from "@/domain/entities/errors/invalid-email";
import InvalidObjectError from "@/domain/entities/errors/invalid-object";
import InvalidUUIDError from "@/domain/entities/errors/invalid-uuid";
import Util from "@/domain/entities/util";

type ParamsProps = {
    unique?: string
    id?: string
    name?: string
    email?: string
}

export default class CheckParams {

    static validade(entity: string, params: ParamsProps) {
        const { id, name, email, unique } = params
        if (id) {
            if (!Util.validateUUID(id)) {
                throw new InvalidUUIDError("Invalid " + entity + " id")
            }
            return { id }
        }

        if (email) {
            if (!Util.validateEmail(email)) {
                throw new InvalidEmailError()
            }
            return { email }
        }

        if (name) {
            if (!Util.validateString(name)) {
                throw new InvalidObjectError("Invalid " + entity + " name")
            }
            return { name }
        }

        if (unique) {
            if (unique.includes("@")) {
                console.log("unique email")
                if (!Util.validateEmail(unique)) {
                    console.log("email")
                    throw new InvalidEmailError()
                }
                console.log("unique email")
                return { email: unique }
            }

            if (!unique.includes("-")) {
                console.log("unique first name")
                if (entity === "interest" && !Util.validateString(unique)) {
                    console.log("unique first name")
                    throw new InvalidObjectError("Invalid " + entity + " name")
                }
                console.log("unique first name")
                return { name: unique }
            }
            if (entity !== "interest" && !["-", " "].some((r) => unique.includes(r))) {
                console.log("unique name")
                if (!Util.validateString(unique)) {
                    console.log("unique name")
                    throw new InvalidObjectError("Invalid " + entity + " name")
                }
                console.log("unique name")
                return { name: unique }
            }

            if (Util.validateUUID(unique)) {
                console.log("unique id")
                return { id: unique }
            }
            console.log("unique id")
            throw new InvalidUUIDError("Invalid " + entity + " id")
        }

        throw new InvalidObjectError("Invalid parameter")
    }
}
