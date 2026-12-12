# LG-14 Complaint Redressal System

**Brief 63 — Backend Development Fundamentals**

A Node.js, Express.js and MongoDB REST API for submitting and resolving complaints.

## Project rules from the LG-14 brief

1. **Access rule:** Only an officer can resolve a complaint.
2. **Data rule:** A complaint cannot be resolved/closed without a resolution note.
3. **Limit rule:** An unresolved complaint is flagged as escalated after 7 days.

## Technology

- Node.js and Express.js
- MongoDB Atlas and Mongoose
- bcryptjs for password hashing
- JSON Web Tokens (JWT) for authentication

## Setup

1. Install Node.js (LTS).
2. Extract this ZIP and open the project folder in VS Code.
3. Open a terminal in this folder and run:

   ```bash
   npm install
   ```

4. Copy `.env.example` to a new file named `.env`.
5. Put your MongoDB Atlas connection string in `MONGODB_URI`.
6. Set a long random value for `JWT_SECRET`.
7. Start the server:

   ```bash
   npm run dev
   ```

   Or use `npm start`.

The API runs at `http://localhost:5000`.

**Never upload `.env` or share your real database password/JWT secret.**

## Important note about officer accounts

Public registration always creates a normal `user` account. To test officer-only resolution, register a user, then use MongoDB Atlas or Compass to change that account's `role` field to `"officer"`. Do not make public registration accept a role from the request body; that would let anyone become an officer.

In MongoDB Compass, open the `users` collection, find the account, and edit:

```json
{ "role": "officer" }
```

## API endpoints

All complaint endpoints require this header after login:

`Authorization: Bearer YOUR_JWT_TOKEN`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API welcome |
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/complaints` | Submit complaint |
| GET | `/api/complaints` | List permitted complaints |
| GET | `/api/complaints/:id` | Get one complaint |
| PUT | `/api/complaints/:id` | Edit own unresolved complaint |
| DELETE | `/api/complaints/:id` | Delete own complaint (or officer) |
| PATCH | `/api/complaints/:id/resolve` | Resolve complaint (officer only) |

### Example request bodies

Register:
```json
{ "name": "Chandu", "email": "chandu@example.com", "password": "secret123" }
```

Login:
```json
{ "email": "chandu@example.com", "password": "secret123" }
```

Create complaint:
```json
{
  "title": "Street light not working",
  "description": "The street light near the bus stop is not working.",
  "category": "Civic issue"
}
```

Resolve (must be logged in as an officer):
```json
{ "resolutionNote": "The street light was repaired and tested." }
```

## Role 3 — Chandu's assigned module

Files owned by Role 3:

- `src/middleware/authMiddleware.js`
- The protected-route wiring in `src/routes/complaintRoutes.js`
- The officer-only access check on `PATCH /:id/resolve`

### How authentication works

1. The user logs in and receives a JWT.
2. The client sends the token in the `Authorization: Bearer <token>` header.
3. `authenticateToken` verifies the token using `JWT_SECRET`.
4. It loads the user from MongoDB (without the password) and attaches the user to `req.user`.
5. The next middleware/controller runs.

### How the Access rule works

The resolve route uses middleware in this order:

```js
router.patch("/:id/resolve", allowOfficer, resolveComplaint);
```

All complaint routes first pass through `authenticateToken` because of `router.use(authenticateToken)`. Then `allowOfficer` checks `req.user.role`. If the role is not `officer`, the API returns **403 Forbidden**. An officer can continue to the controller.

### Status codes to explain in viva

- **401 Unauthorized:** Token missing, invalid or expired.
- **403 Forbidden:** User is logged in but is not an officer.
- **200 OK:** Officer successfully resolved the complaint.
- **400 Bad Request:** Resolution note missing.

## Postman testing

1. Register a normal user.
2. Login and copy the returned token.
3. Create a complaint using the token.
4. Try `PATCH /api/complaints/COMPLAINT_ID/resolve` as a normal user. Expected: `403`.
5. Change that test account's role to `officer` in MongoDB.
6. Login again and copy a fresh token.
7. Resolve with a non-empty `resolutionNote`. Expected: `200`.
8. Try resolving without a note. Expected: `400`.

A ready-to-import collection is in `postman/LG14-Complaint-Redressal.postman_collection.json`.

## Team responsibility split

- Susvitha: server, MongoDB connection, environment config, User model, registration and password hashing.
- Hasya: login and JWT creation.
- Chandu: JWT authentication middleware and officer-only Access rule.
- Madhukar: complaint CRUD and 7-day escalation rule.
- Vinay Vardhan: validation, error handling, Postman tests, README and resolution-note Data rule.

This starter project brings the modules together for integration. Each member should review, run and be able to explain their assigned files before the presentation.
