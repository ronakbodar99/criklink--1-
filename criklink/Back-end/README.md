# CrikLink Backend API

A Node.js/Express backend for the CrikLink application with MongoDB integration.

## Features

- ✅ User Registration & Authentication with JWT
- ✅ Password Hashing with bcrypt
- ✅ Player and Ground Owner Support
- ✅ MongoDB Database Integration
- ✅ RESTful API Endpoints
- ✅ CORS Enabled
- ✅ Environment Configuration

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or remote connection)
- npm or yarn

## Installation

```bash
npm install
```

## Environment Setup

Create a `.env` file in the Back-end directory (or copy from `.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/criklink
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

## Running the Server

**Important:** Make sure MongoDB is running before starting the server!

Development mode (with auto-restart):

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Users (`/api/users`)

#### POST `/api/users/register`

Register a new user

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "phone": "1234567890",
  "userType": "player",
  "fullName": "John Doe",
  "groundName": "",
  "groundLocation": ""
}
```

**Response:** `201 Created`

```json
{
  "message": "Registration successful",
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "username": "user",
    "email": "user@example.com",
    "fullName": "John Doe",
    "phone": "1234567890",
    "userType": "player"
  }
}
```

#### POST `/api/users/login`

Login user

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Login successful",
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "username": "user",
    "email": "user@example.com"
  }
}
```

#### POST `/api/users/logout`

Logout user

**Response:** `200 OK`

#### GET `/api/users/profile/:id`

Get user profile by ID

**Response:** `200 OK`

### Matches (`/api/matches`)

- `GET /api/matches` - Get all matches
- `GET /api/matches/:id` - Get match by ID
- `POST /api/matches` - Create new match
- `PUT /api/matches/:id` - Update match
- `DELETE /api/matches/:id` - Delete match

## Database Schema

### User Model

```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  fullName: String,
  avatar: String,
  phone: String (required),
  userType: String (enum: ['player', 'groundOwner']),
  groundName: String,
  groundLocation: String,
  stats: Object,
  recentMatches: Array,
  teams: Array,
  timestamps: true
}
```

## Testing

You can test the API using:

- Postman
- Thunder Client (VS Code extension)
- cURL
- Integrated frontend application

## Integration

This backend is designed to work with the CrikLink React frontend. See the main `INTEGRATION_GUIDE.md` for full setup instructions.

## Dependencies

- express: Web framework
- mongoose: MongoDB ODM
- bcrypt: Password hashing
- jsonwebtoken: JWT authentication
- cors: CORS middleware
- dotenv: Environment variables

## Technologies Used

- Express.js
- CORS
- dotenv
