# Registration and Login Backend API

A robust backend API for user registration and authentication built with Node.js, TypeScript, and Prisma ORM.

## Features

- ✅ User Registration with validation
- ✅ User Login with JWT authentication
- ✅ Password hashing with bcrypt
- ✅ Input validation with express-validator
- ✅ Neon PostgreSQL database with Prisma ORM
- ✅ TypeScript for type safety
- ✅ Protected routes with JWT middleware
- ✅ Error handling middleware
- ✅ CORS enabled
- ✅ User profile endpoint

## Tech Stack

- **Node.js** - Runtime environment
- **TypeScript** - Type safety
- **Express.js** - Web framework
- **Prisma ORM** - Database toolkit
- **Neon PostgreSQL** - Cloud PostgreSQL database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Neon PostgreSQL:**
   - Create an account at [Neon](https://neon.tech)
   - Create a new project and database
   - Copy your connection string from the dashboard

3. **Configure environment:**
   - Copy `.env.example` to `.env`
   - Update `DATABASE_URL` with your Neon connection string

4. **Set up the database:**
   ```bash
   npm run db:generate
   npm run db:push
   ```

5. **Start development server:**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check
- **GET** `/api/health` - Check if the API is running

### Authentication

#### Register User
- **POST** `/api/auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "username": "testuser",
    "password": "password123",
    "firstName": "John", // optional
    "lastName": "Doe"    // optional
  }
  ```

#### Login User
- **POST** `/api/auth/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```

#### Get User Profile (Protected)
- **GET** `/api/auth/profile`
- **Headers:** `Authorization: Bearer <jwt_token>`

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "details": [] // Validation errors if any
  }
}
```

## Environment Variables

Create a `.env` file in the root directory (copy from `.env.example`):

```env
# Get this connection string from your Neon PostgreSQL dashboard
DATABASE_URL="postgresql://username:password@your-neon-host/database?sslmode=require"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
PORT=3000
NODE_ENV=development
```

## Database Schema

The application uses the following user model:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  username  String   @unique
  password  String
  firstName String?
  lastName  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio (database GUI)

## Security Features

- Passwords are hashed using bcrypt with 12 salt rounds
- JWT tokens expire after 7 days
- Input validation for all endpoints
- SQL injection protection via Prisma ORM
- CORS protection
- Error handling without sensitive information exposure

## Testing the API

You can test the API using tools like Postman, curl, or any HTTP client:

### Register a new user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get profile (use the token from login response):
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong JWT secret
3. Use a production database (PostgreSQL recommended)
4. Enable HTTPS
5. Set up proper logging
6. Configure reverse proxy (nginx)

## License

ISC