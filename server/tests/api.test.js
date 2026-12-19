const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const User = require("../models/User");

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
    process.env.AUTH_RATE_LIMIT_MAX = "1000";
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

    test("rate limits repeated login failures with a 429 message", async () => {
        process.env.AUTH_RATE_LIMIT_MAX = "2";
        const login = () => request(app)
            .post("/api/auth/login")
            .set("X-Forwarded-For", "203.0.113.42")
            .send({ email: "missing@example.com", password: "wrong-password" });

        expect((await login()).status).toBe(401);
        expect((await login()).status).toBe(401);
        const limited = await login();

        expect(limited.status).toBe(429);
        expect(limited.body).toEqual({
            message: "Too many authentication attempts. Please try again later."
        });
    });

    test("does not count successful logins toward the rate limit", async () => {
        await signup();
        process.env.AUTH_RATE_LIMIT_MAX = "1";
        const login = () => request(app)
            .post("/api/auth/login")
            .set("X-Forwarded-For", "203.0.113.43")
            .send({ email: "test@example.com", password: "password123" });

        expect((await login()).status).toBe(200);
        expect((await login()).status).toBe(200);
    });

    test("rate limits password-change attempts", async () => {
        const token = await createUserToken();
        process.env.AUTH_RATE_LIMIT_MAX = "1";
        const changePassword = () => request(app)
            .put("/api/auth/password")
            .set("Authorization", `Bearer ${token}`)
            .set("X-Forwarded-For", "203.0.113.44")
            .send({ currentPassword: "wrong-password", newPassword: "new-password" });

        expect((await changePassword()).status).toBe(400);
        const limited = await changePassword();

        expect(limited.status).toBe(429);
        expect(limited.body).toEqual({
            message: "Too many authentication attempts. Please try again later."
        });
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

test("CORS does not allow an unconfigured origin", async () => {
    const response = await request(app)
        .get("/api/health")
        .set("Origin", "https://untrusted.example");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
});

test("configures proxy trust from TRUST_PROXY", () => {
    expect(app.get("trust proxy")).toBe(1);
});

describe("settings API", () => {
    test("requires a token to read settings", async () => {
        const response = await request(app).get("/api/settings");

        expect(response.status).toBe(401);
        expect(response.body).toEqual({ message: "Please log in" });
    });

    test("returns default settings for a new user", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .get("/api/settings")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            status: "Applied",
            jobType: "Internship"
        });
    });

    test("falls back to defaults for legacy stored values", async () => {
        const created = await signup();
        await User.findByIdAndUpdate(created.body.user.id, {
            settings: { status: "Saved", jobType: "Full-time" }
        });

        const response = await request(app)
            .get("/api/settings")
            .set("Authorization", `Bearer ${created.body.token}`);

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("Applied");
        expect(response.body.jobType).toBe("Internship");
    });

    test("accepts valid status and job type settings", async () => {
        const token = await createUserToken();

        const response = await request(app)
            .put("/api/settings")
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "Shortlisted", jobType: "Job" });

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            status: "Shortlisted",
            jobType: "Job"
        });
    });

    test("rejects invalid status and job type settings with 400", async () => {
        const token = await createUserToken();

        const invalidStatus = await request(app)
            .put("/api/settings")
            .set("Authorization", `Bearer ${token}`)
            .send({ status: "Saved" });
        const invalidJobType = await request(app)
            .put("/api/settings")
            .set("Authorization", `Bearer ${token}`)
            .send({ jobType: "Full-time" });

        expect(invalidStatus.status).toBe(400);
        expect(invalidStatus.body).toEqual({ message: "Invalid value for status" });
        expect(invalidJobType.status).toBe(400);
        expect(invalidJobType.body).toEqual({ message: "Invalid value for jobType" });
    });
});
