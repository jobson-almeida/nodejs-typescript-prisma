import axios from "axios"
import { randomUUID } from "crypto";
import { describe, test, expect } from "vitest"

describe("Interest API", () => {
  const apiUrl = "http://localhost:4000"
  let id = ""
  let unique = ""

  test("creates a new interest", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/`,
      method: "post",
      data: {
        name: `name${randomUUID().replaceAll("-", "")}`,
        active: true
      },
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(201)
  });

  test("lists interests", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    const [interest] = response.data
    id = interest.id
    unique = interest.name

    expect(response).not.toBeNull()
    expect(interest.active).toBeTruthy()
    expect(response.status).toBe(200)
  });

  test("gets an interest by id", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/${id}`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(200)
  });

  test("rejects an invalid uuid id", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/1`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(400)
  });

  test("returns not found for an unknown id", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/97572471-d052-4488-8a53-0ebc62d5a649`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(404)
  });

  test("gets an interest by name", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/${unique}`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(200)
  });

  test("rejects an invalid name", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/new  interest`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(400)
  });

  test("returns not found for an unknown name", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/other interest`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(404)
  });

  test("updates an interest", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/${id}`,
      method: "put",
      data: {
        name: `name${randomUUID().replaceAll("-", "")}`,
        active: false
      },
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(204)
  });

  test("deletes an interest by id", async () => {
    const response = await axios({
      url: `${apiUrl}/interests/${id}`,
      method: "delete",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(204)
  });

});