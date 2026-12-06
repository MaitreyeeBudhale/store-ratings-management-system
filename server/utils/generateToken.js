const jwt=require("jsonwebtoken")

const gernerateToken=(id)=>{
    return jwt.sign({
        id
    },process.env.JWT_SECRET,{expiresIn:'2h'})
}
module.exports=gernerateToken



// 1️⃣ User Login

// User sends email/password to the server via a login API.

// Server verifies the credentials against the database.

// 2️⃣ Token Generation

// If credentials are correct, the server generates a JWT token using a secret key (JWT_SECRET).

// The token contains user info like _id or role, and has an expiry time.

// 3️⃣ Send Token to Client

// The server sends the JWT back in the response.

// The client (frontend or mobile app) stores it in localStorage, cookies, or session.

// 4️⃣ Client Sends Token on Requests

// For protected routes (like /tasks), the client includes the token in the Authorization header:

// Authorization: Bearer <token>

// 5️⃣ Server Verifies Token

// Server extracts the token from the header and verifies it using the same secret key.

// If valid → user is authenticated → grant access.

// If invalid or expired → return 401 Unauthorized.

// ✅ Optional:

// Logout only deletes the token on the client.

// For full security, you can implement token blacklist or refresh tokens.