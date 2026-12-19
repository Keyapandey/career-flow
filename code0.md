                                AI DEVELOPMENT LOG :CODE0
I used the Code0 VS Code extension for five tasks on CareerFlow. For each one, I wrote the prompt, read the plan before approving it and verified the result myself by running tests, using the app, and reading the diff. I also record where Code0 got things wrong, because that was part of what I learned.

My workflow: Code0 writes a plan, I review and approve it, and it builds on a new branch. I run the checks before merging into main. I read the plan every time and twice I rewrote my prompt because the first plan was missing something.




________________________________________
Task 1: Explain how login works end to end

PROMPT:
Explain how login works end to end??

HOW CODE0 HELPED:
I wanted to understand my own auth flow properly before changing it. Code0 traced it through the real files:
•	AuthContext.jsx stores the user and token in localStorage.
•	authmodal.jsx submits the login form.
•	authController.js checks the password with bcrypt and returns a 7-day JWT.
•	The auth middleware verifies the token on every protected route and puts the user ID on req.userId.
•	api.js logs the user out on any 401 response.

WHAT I CHECKED MYSELF:
I manually tested the end-to-end login and authentication flow:
o	Successfully created a new account using a valid name, email address and password.
o	Logged in using the same email address and password used during signup.
o	Verified that login was successful and the user could access the application.
o	Attempted to log in using an incorrect email address. The application rejected the login.
o	Attempted to log in using an incorrect password with an existing email address. The application   rejected the login.
o	Verified that invalid credentials do not grant access to the application.
•	The 401 detail changed how I wrote every later prompt. Validation errors and rate-limit errors must never return 401, or the app logs the user out. I added this rule to the prompts for tasks 3, 4 and 5.


OUTCOME:
No code changes. I can now explain the login flow myself, and the 401 rule shaped the rest of the work.
 




________________________________________
Task 2: Jest + Supertest + MongoDB Memory Server

PROMPT:
Set up Jest and Supertest with MongoDB-memory-server and write tests for signup, login, creating an application, changing its status and accessing a protected route without a token.
I added a follow-up asking it to use a fake JWT_SECRET in the tests and to make sure nothing connects to MONGO_URI when the app is imported.

HOW CODE0 HELPED:
It planned the setup: a test script, a Jest config, an in-memory database cleared between tests, and a change to server.js so it exports the app and only listens when run directly. That server.js change is what makes the app testable at all. It also wrote the first tests.

WHERE IT WENT WRONG:
1.	It ran npm test from the repo root, where there is no test script and failed with "Missing script: test". I caught this and told it to run from server.
2.	It then kept asking for approval and retrying the same command, so I stopped it.
3.	Once the tests ran, all 7 failed with Missing required sub-document 'driver' in the client metadata document.

WHAT I DID ABOUT IT:
I first created a standalone Node.js script (check-mongo.js) to connect to the same in-memory MongoDB instance. The script connected successfully, confirming that the database setup itself was working correctly. The issue occurred only when running the connection inside Jest.
After investigating the difference between the standalone Node environment and the Jest environment, I identified an issue with the MongoDB driver's dynamic import of the Node.js os module. The driver was unable to load the module correctly under Jest, resulting in empty client metadata. I manually updated the mongoose. Connect() configuration in beforeAll to pass the os module directly:
mongoose.connect(uri, { runtimeAdapters: { os: require("os") } });
This addressed the environment-specific configuration issue.

WHAT I CHECKED MYSELF:
o	Ran npm test -- --runInBand from server: 7 tests passing.
o	Confirmed the tests never touch my real database. They use the fake JWT_SECRET from tests/set-env.js.


OUTCOME:
Merged and pushed (commit b106c04). From this point on, every change was backed by tests.
 





________________________________________
Task 3: Input validation and centralized error handling

PROMPT:
Add input validation and centralized error handling to the Express server in server/. Validate: signup (name required, valid email format, password at least 6 characters), login (email and password required), creating and updating applications (company and role required, status must be one of Applied/Shortlisted/Interview/Selected/Rejected, valid dates), uploads (only PDF, Word or image files, max 5 MB), and any route taking a Mongo ID. Every error must keep the shape { "message": "..." }. Use 400 for validation errors and never 401, because the client logs the user out on 401. One central error handler for unexpected errors (500, no stack traces). Add tests for the new rejections. Don't change the beforeAll connect options. Run commands from the server folder.
I included the 401 rule and the beforeAll rule because of what I learned in tasks 1 and 2.

HOW CODE0 HELPED:
It read the existing controllers first, then proposed a plan:
•	a new middleware/validate.js
•	a central middleware/errorHandler.js registered after the routes
•	upload errors routed through the same JSON error path
It also wrote the rejection tests covering bad email, short password, missing fields, invalid IDs, bad status, bad dates and upload restrictions.

WHAT I CHECKED MYSELF:
o	Read the plan against my rules before approving: 400 not 401, { message } shape, and unchanged success responses.
o	Ran npm test -- --runInBand: 18 passing, up from 7. The 11 new tests are the rejection cases.
o	Attempted to upload a .txt file to verify that unsupported file formats are rejected.
o	Updated an application's status and verified that the changes were reflected correctly on the Applications page.
o	Checked the Planning page to confirm that application activities and status updates were displayed correctly.
o	Tested the login functionality to ensure that authentication continued to work correctly after the backend changes.


OUTCOME:
Merged (commit a3f3c72). The API now rejects bad input with clear messages, and unexpected errors return a safe 500.
 





________________________________________
Task 4: Security hardening

PROMPT:
Harden the Express server in server/: restrict CORS to a CLIENT_ORIGIN env var (default http://localhost:5173); add helmet; add express-rate-limit to login and signup (10 attempts per 15 minutes per IP) returning 429 with { "message": "..." }, never 401; fail fast at startup if JWT_SECRET or MONGO_URI is missing; create server/.env.example and confirm .env is git-ignored; add tests for rate limiting and CORS.

HOW CODE0 HELPED:
It added helmet, the CORS restriction, the rate limiter, and the startup checks. It also went beyond my request in two useful ways:
•	Successful logins do not count towards the limit (skipSuccessfulRequests).
•	It added a TRUST_PROXY setting, which turned out to be necessary when I deployed behind Render's proxy.
It also wrote server/.env.example and the rate-limit and CORS tests.

WHAT I CHECKED MYSELF:
o	npm test -- --runInBand: 23 passing, up from 18.
o	Tested in the real app: after 10 wrong logins, the 11th showed "too many authentication attempts" instead of logging me out.
o	Confirmed server/.env is not tracked by Git and .env.example is.
o	The fail-fast check paid off later: my first Render deploy stopped with a clear error because I had not set JWT_SECRET yet.


OUTCOME:
Merged (commit e35c60c). Limitations I am keeping in mind: CORS only controls browsers, not server-to-server requests, and the rate limit is per IP.






 ________________________________________
Task 5: Wire Settings defaults into the Add Application form

PROMPT:
Wire the "Default status" and "Preferred job type" settings into the Add application form. Applications.jsx hardcodes status "Applied" and type "Job" and nothing reads the saved settings. Make the form load /settings and use them as initial values. Fix the mismatch: Settings offers "Saved" as a status and "Internship/Full-time/Remote" as job type, but the server only accepts the real values. Align them (status: Applied, Shortlisted, Interview; job type: Job, Internship). If a user already saved an old value, fall back to the default. Keep the { message } shape, no 401 for validation. Add settings API tests.

HOW CODE0 HELPED:
I found the mismatch during my own review of the app and gave it to Code0 in the prompt. It then:
•	changed the Settings options, the allowed values in settingsController.js, and the form's initial state
•	cleaned up legacy saved values so an old "Saved" does not break anything
•	wrote settings API tests for defaults, a valid update, an invalid update returning 400 and a request with no token.

WHAT I CHECKED MYSELF:
o	npm test -- --runInBand: 28 passing, up from 23.
o	Changed the Default Status preference in Settings and saved the changes.
o	Opened the Add Application form and checked whether the selected default status was automatically populated.
o	Changed the Preferred Job Type preference and verified whether the form reflected the saved selection.
o	Checked that the form used valid default values when previously saved preferences were unsupported or outdated.


OUTCOME:
Merged (commit 1048f85). The settings now actually change the app's behavior. 






________________________________________
                             What I Learned About Working with Code0

•	Strong at reading and planning: The plan-then-approve workflow was useful for understanding tasks and reviewing proposed implementation steps. However, its debugging approach was weaker when an error persisted, as it sometimes repeated the same failing command instead of exploring an alternative solution.
•	Limited project-specific memory: Project constraints, such as returning HTTP 400 instead of 401 for validation errors, had to be explicitly included in multiple prompts to ensure consistency.
•	Specific prompts produced better results: Providing clear requirements, constraints and explicit instructions about what not to change resulted in more accurate plans and implementations.
•	Tests provided a safety net: I used automated tests to verify changes and treated passing test results as an important checkpoint before accepting implementations.
•	Manual code review remained essential: I reviewed the generated code, checked how it integrated with the existing application and made corrections where necessary rather than accepting AI-generated changes blindly.

