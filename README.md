# Authentication System

A robust, production-ready Node.js authentication system built with Express.js and JWT. This system provides comprehensive user authentication with email verification, session management, and security best practices.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Usage Examples](#usage-examples)
- [Security](#security)
- [Error Handling](#error-handling)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

- **User Registration & Authentication**
  - Secure password hashing with SHA-256
  - Email verification via OTP
  - Duplicate email/username prevention
  
- **JWT-Based Authorization**
  - Access tokens with 30-minute expiration
  - Refresh tokens with 7-day expiration
  - Stateful session tracking
  
- **Session Management**
  - Per-device session tracking with IP and user-agent logging
  - Logout specific sessions
  - Logout all sessions across devices
  
- **Security**
  - HTTP-only cookies for token storage
  - CORS protection with SameSite cookie policy
  - Email verification before account activation
  - Secure password storage
  
- **Email Integration**
  - Gmail OAuth2 integration
  - HTML-formatted OTP emails
  - Automatic OTP generation and management

## 🛠️ Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js v5.2.1
- **Database:** MongoDB with Mongoose v9.9.1
- **Authentication:** JWT (jsonwebtoken v9.0.3)
- **Email Service:** Nodemailer v9.0.5 with Gmail OAuth2
- **Development:** Nodemon for live reload
- **Utilities:** Cookie Parser, dotenv for environment management

## 📦 Prerequisites

- Node.js (v14 or higher)
- MongoDB instance (local or cloud)
- Google Cloud account for Gmail OAuth2 credentials
- npm or yarn package manager

## 🚀 Installation

### 1. Clone and Setup

```bash
git clone <repository-url>
cd Authentication
npm install
```

### 2. Install Dependencies

```bash
npm install express jsonwebtoken mongoose mongodb nodemailer cookie-parser dotenv nodemon
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/authentication
# or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/authentication

# JWT Configuration
JWT_SECRET_KEY=0be6c4cf331d864e73127d3e5510f7fabc713a714da46ca3b682a2d8935cdf0a
JWT_REFRESH_SECRET=your-refresh-secret-key
ACCESS_TOKEN_EXPIRY=30m
REFRESH_TOKEN_EXPIRY=7d

# Gmail OAuth2 Configuration
GOOGLE_USER=your-email@gmail.com
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REFRESH_TOKEN=your-refresh-token

# Server Configuration
PORT=7001
NODE_ENV=development
```

### 4. Start the Server

**Development Mode:**
```bash
npm run dev  # if configured in package.json
# or manually:
node server.js
```

**Production Mode:**
```bash
NODE_ENV=production node server.js
```

## 📁 Project Structure

```
Authentication/
├── src/
│   ├── app.js                      # Express app configuration
│   ├── config/
│   │   └── index.js                # Gmail OAuth2 credentials
│   ├── controller/
│   │   └── auth.controller.js      # Authentication logic
│   ├── Database/
│   │   └── dbConnection.js         # MongoDB connection
│   ├── module/
│   │   ├── user.model.js           # User schema
│   │   ├── session.model.js        # Session tracking
│   │   └── otp.model.js            # OTP management
│   ├── routes/
│   │   └── auth.routes.js          # API route definitions
│   ├── services/
│   │   └── email.service.js        # Email sending service
│   └── utils/
│       └── utils.generateOtp.js    # OTP generation utility
├── AuthenticationSystem/
│   ├── login.yml                   # API documentation (Postman/Swagger)
│   └── opencollection.yml          # OpenAPI collection
├── server.js                       # Entry point
├── package.json                    # Dependencies & scripts
└── README.md                       # This file
```

## 📡 API Documentation

### Base URL
```
http://localhost:7001/api/auth
```

### Authentication Endpoints

#### 1. Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "user": {
    "username": "john_doe",
    "email": "john@example.com",
    "_id": "507f1f77bcf86cd799439011"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields
- `409 Conflict` - Username or email already exists

---

#### 2. Verify Email (OTP)
```http
GET /api/auth/verifyEmail?email=john@example.com&otp=123456
```

**Response (200 OK):**
```json
{
  "message": "Email verified successfully"
}
```

---

#### 3. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Cookies Set:**
- `refreshToken` (HttpOnly, Secure, SameSite=Strict, 7-day expiry)

---

#### 4. Get User Details
```http
GET /api/auth/getUserDetails
Authorization: Bearer <accessToken>
```

**Response (200 OK):**
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com",
    "isEmailVerified": true
  }
}
```

---

#### 5. Refresh Token
```http
GET /api/auth/refreshToken
Cookie: refreshToken=<refreshToken>
```

**Response (200 OK):**
```json
{
  "message": "Token refreshed successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

#### 6. Logout
```http
GET /api/auth/logout
Cookie: refreshToken=<refreshToken>
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

---

#### 7. Logout All Devices
```http
GET /api/auth/logoutAllDevices
Cookie: refreshToken=<refreshToken>
```

**Response (200 OK):**
```json
{
  "message": "Logged out from all devices successfully"
}
```

## 💻 Usage Examples

### Using cURL

```bash
# Register
curl -X POST http://localhost:7001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "securePassword123"
  }'

# Login
curl -X POST http://localhost:7001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'

# Get user details with token
curl -X GET http://localhost:7001/api/auth/getUserDetails \
  -H "Authorization: Bearer <accessToken>"
```

### Using Node.js/Fetch

```javascript
// Register
const response = await fetch('http://localhost:7001/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'john_doe',
    email: 'john@example.com',
    password: 'securePassword123'
  })
});

const data = await response.json();
console.log(data);
```

## 🔒 Security

### Best Practices Implemented

1. **Password Security**
   - Passwords are hashed using SHA-256
   - Never stored in plain text
   - Consider upgrading to bcrypt for better security

2. **JWT Security**
   - Signed tokens prevent tampering
   - Separate access and refresh tokens
   - Refresh tokens stored in HTTP-only cookies

3. **Cookie Security**
   - `HttpOnly` flag prevents XSS attacks
   - `Secure` flag ensures HTTPS-only transmission (production)
   - `SameSite=Strict` prevents CSRF attacks

4. **Session Tracking**
   - IP address and user-agent logging
   - Device-specific sessions
   - Granular logout control

### Recommendations

- [ ] Upgrade password hashing to `bcrypt` library
- [ ] Implement rate limiting on login/register endpoints
- [ ] Add CSRF tokens for state-changing operations
- [ ] Implement 2FA (Two-Factor Authentication)
- [ ] Use HTTPS in production
- [ ] Store JWT_SECRET in secure vault (e.g., AWS Secrets Manager)
- [ ] Add input validation and sanitization
- [ ] Implement request logging and monitoring
- [ ] Add comprehensive error logging
- [ ] Set up automated security scanning

## ⚠️ Error Handling

The API returns standard HTTP status codes:

| Status Code | Meaning |
|-------------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error - Server error |

## 📝 Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit changes (`git commit -m 'Add amazing feature'`)
3. Push to branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

---

## 🆘 Support

For issues or questions:
1. Check the [Postman Collection](./AuthenticationSystem/login.yml)
2. Review error logs in console
3. Verify environment variables are set correctly
4. Check MongoDB connection status

## 📞 Contact

For additional support, please reach out to the development team.

**Last Updated:** 2026-08-16
