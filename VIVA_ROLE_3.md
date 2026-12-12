# Chandu — Role 3 Viva Preparation

## My assigned task
I developed the authentication middleware and Access rule for the LG-14 Complaint Redressal System.

## 1. What is authentication?
Authentication checks who the user is. In this project, the user logs in and receives a JWT token.

## 2. What is authorization?
Authorization checks what an authenticated user is allowed to do. Our rule says only an officer can resolve a complaint.

## 3. What is middleware?
Middleware is a function that runs between receiving a request and sending the response. It can check a token, validate permissions, or pass control using `next()`.

## 4. What does authenticateToken do?
- Reads the Authorization header.
- Extracts the Bearer token.
- Verifies it using the JWT secret.
- Finds the user in MongoDB.
- Attaches the user to `req.user`.
- Returns 401 if the token is missing, invalid or expired.

## 5. What does allowOfficer do?
It checks `req.user.role`. If the role is not `officer`, it returns 403 Forbidden. Otherwise it calls `next()`.

## 6. Why 401 and 403 are different?
401 means the request is not properly authenticated. 403 means the user is authenticated but does not have permission.

## 7. How is the Access rule applied?
The complaint router first applies `authenticateToken` to all complaint endpoints. The resolve endpoint additionally uses `allowOfficer`.

## 8. Why should users not choose their own role during registration?
If registration accepted `role: "officer"` from anyone, a normal user could give themselves officer permissions. Therefore, registration creates a normal user, and an authorized administrator changes the role.

## Live viva tasks to practise
1. Remove the Authorization header and call `GET /api/complaints`. Explain the 401 response.
2. Login as a normal user and call the resolve endpoint. Explain the 403 response.
3. Change the test account role to `officer`, login again, and call resolve. Explain why it now works.
4. Open `src/middleware/authMiddleware.js` and explain each function.

## Short presentation script
"My name is Chandu. My responsibility in the LG-14 project is authentication middleware and the Access rule. I created middleware to verify the JWT token sent by the user. After verification, I get the user's details from MongoDB and attach them to the request. I also created an officer authorization middleware. It checks the user's role and allows only officers to resolve complaints. If the token is missing or invalid, the API returns 401. If a normal user tries to resolve a complaint, it returns 403. This implements our project's Access rule."
