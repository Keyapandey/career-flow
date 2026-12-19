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
    test("rejects an invalid signup email with a validation response", async () => {
        const response = await signup({ email: "not-an-email" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Enter a valid email address" });
    });

    test("rejects a short signup password with a validation response", async () => {
        const response = await signup({ password: "12345" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Password must be at least 6 characters" });
    });

    test("rejects missing signup fields with a validation response", async () => {
        const response = await request(app).post("/api/auth/signup").send({
            email: "test@example.com",
            password: "password123"
        });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Name is required" });
    });

    test("rejects missing login fields with a validation response", async () => {
        const response = await request(app).post("/api/auth/login").send({ email: "test@example.com" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Email and password are required" });
    });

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
    test("rejects an application with missing company or role", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ role: "Engineer" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Company and role are required" });
    });

    test("rejects an invalid application status", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Example Co", role: "Engineer", status: "In Review" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Invalid status" });
    });

    test("rejects an invalid next-step date", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Example Co", role: "Engineer", nextStepDate: "not-a-date" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Next step date must be a valid date" });
    });

    test("rejects an invalid application ID", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .get("/api/applications/not-an-object-id")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Invalid id" });
    });

    test("rejects an invalid status update", async () => {
        const token = await createUserToken();
        const created = await request(app)
            .post("/api/applications")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Example Co", role: "Engineer" });

        const response = await request(app)
            .put(`/api/applications/${created.body._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "In Review" });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Invalid status" });
    });

    test("rejects a non-PDF, Word, or image upload", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/documents")
            .set("Authorization", `Bearer ${token}`)
            .field("kind", "resume")
            .attach("file", Buffer.from("not a document"), {
                filename: "malware.exe",
                contentType: "application/octet-stream"
            });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "Only PDF, Word and image files are allowed" });
    });

    test("rejects an upload larger than 5 MB", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .post("/api/documents")
            .set("Authorization", `Bearer ${token}`)
            .field("kind", "resume")
            .attach("file", Buffer.alloc(5 * 1024 * 1024 + 1), {
                filename: "resume.pdf",
                contentType: "application/pdf"
            });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ message: "File must be 5 MB or smaller" });
    });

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
