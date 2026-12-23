import axios from "axios"
import { randomUUID } from "crypto";
import { describe, test, expect } from "vitest"

describe("API test using axios", () => {
  let id = ""
  let unique = ""

  test('Should create an interest', async () => {
    const response = await axios({
      url: "http://localhost:4000/interests/",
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

  test('Should get interests', async () => {
    const response = await axios({
      url: "http://localhost:4000/interests/",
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
    //expect(response.data).toHaveLength(1)
    expect(interest.active).toBeTruthy()
    expect(response.status).toBe(200)
  });

  test('Should get an interest from id', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/${id}`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(200)
  });

  test('Should not get an interest from invalid uuid id', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/1`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(400)
  });

  test('Should not get an interest from id not exist', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/97572471-d052-4488-8a53-0ebc62d5a649`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(404)
  });

  test('Should get an interest from name', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/${unique}`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(200)
  });

  test('Should not get an interest from invalid name', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/new  interest`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(400)
  });

  test('Should not get an interest from name', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/other interest`,
      method: "get",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 400 && status <= 500;
      },
    })
    expect(response.status).toBe(404)
  });

  test('Should update an interest', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/${id}`,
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

  test('Should delete an interest from id', async () => {
    const response = await axios({
      url: `http://localhost:4000/interests/${id}`,
      method: "delete",
      responseType: "json",
      validateStatus: function (status) {
        return status >= 200 && status < 299;
      },
    })
    expect(response.status).toBe(204)
  });

});