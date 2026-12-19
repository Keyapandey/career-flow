const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

const connectSpy = jest.spyOn(mongoose, "connect");
const app = require("../server");
const connectedDuringImport = connectSpy.mock.calls.length > 0;
connectSpy.mockRestore();

let mongo;

const signup = async (overrides = {}) => {
    const response = await request(app).post("/api/auth/signup").send({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
        ...overrides
    });

    return response;
};

const createUserToken = async () => {
    const response = await signup();
    return response.body.token;
};

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri(), {
        runtimeAdapters: { os: require("os") }
    });
});

afterEach(async () => {
    if (mongoose.connection.readyState !== 1) return;

    await Promise.all(
        Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({}))
    );
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    if (mongo) await mongo.stop();
});

describe("authentication", () => {
    test("signs up a user and returns a token", async () => {
        const response = await signup();

        expect(response.status).toBe(201);
        expect(response.body.token).toEqual(expect.any(String));
        expect(response.body.user).toMatchObject({
            name: "Test User",
            email: "test@example.com"
        });
        expect(response.body.user.password).toBeUndefined();
    });

    test("logs in with valid credentials", async () => {
        await signup();

        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "test@example.com", password: "password123" });

        expect(response.status).toBe(200);
        expect(response.body.token).toEqual(expect.any(String));
        expect(response.body.user.email).toBe("test@example.com");
    });

    test("rejects invalid login credentials", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({ email: "missing@example.com", password: "password123" });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("Invalid email or password");
    });
});

describe("applications", () => {
    test("creates an application for the authenticated user", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Example Co", role: "Engineer" });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            company: "Example Co",
            role: "Engineer",
            status: "Applied"
        });
    });

    test("changes an application's status and records its history", async () => {
        const token = await createUserToken();
        const created = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Example Co", role: "Engineer" });

        const response = await request(app)
            .put(`/api/applications/${created.body._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "Interview", note: "Technical interview" });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("Interview");
        expect(response.body.history).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ status: "Interview", note: "Technical interview" })
            ])
        );
    });
});

test("does not connect to MongoDB when the app is imported", () => {
    expect(connectedDuringImport).toBe(false);
});

test("rejects access to a protected route without a token", async () => {
    const response = await request(app).get("/api/applications");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Please log in");
});
