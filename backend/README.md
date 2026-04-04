# Task Management System - Backend

This is the backend service for the Task Management System. It provides a RESTful API for user authentication and task management, built with Node.js, Express, and TypeScript.

## ✨ Features

-   **User Authentication**: Secure user registration, login, and logout using JWTs stored in cookies.
-   **Task Management**: Full CRUD (Create, Read, Update, Delete) operations for tasks.
-   **Health Check**: A root endpoint (`/`) to verify the API is running.
-   **Structured Logging**: HTTP request logging with `morgan`.
-   **Robust Error Handling**: Centralized error handling middleware for consistent error responses.
-   **CORS Ready**: Configured to accept requests from the frontend application.

## 🛠️ Technologies Used

-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Language**: TypeScript
-   **Environment Variables**: dotenv
-   **Middleware**:
    -   `cors` for Cross-Origin Resource Sharing
    -   `morgan` for HTTP request logging
    -   `cookie-parser` for parsing cookies
    -   `http-errors` for creating HTTP errors

## 🚀 Getting Started

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm or yarn
-   A database (e.g., PostgreSQL, MySQL, MongoDB). The choice depends on the data layer configuration (e.g., Prisma).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-folder>/backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the `backend` directory by copying the example file.
    ```bash
    cp .env.example .env
    ```
    Then, update the `.env` file with your specific configuration (database URL, JWT secret, etc.).

4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will start on the port specified in your `.env` file (defaults to `5001`).

## ⚙️ Environment Variables

Create a `.env` file in the root of the backend directory. An `.env.example` file should be included as a template.

```env
# .env
BACKEND_PORT=5001
FRONTEND_URL=http://localhost:3000
DATABASE_URL="your-database-connection-string"
JWT_SECRET="your-super-secret-jwt-key"
NODE_ENV=development
```

## 📜 API Endpoints

The API is prefixed with `/api`.

### Health Check

-   `GET /`
    -   **Description**: Checks if the API is running.
    -   **Success Response**: `200 OK` with `{ "message": "Task Management API is up and running!" }`

### Authentication (`/api/auth`)

-   `POST /register`: Register a new user.
-   `POST /login`: Log in a user and receive a JWT.
-   `POST /logout`: Log out the current user.

### Tasks (`/api/tasks`)

-   `GET /`: Get all tasks for the authenticated user.
-   `POST /`: Create a new task.
-   `GET /:id`: Get a specific task by its ID.
-   `PUT /:id`: Update a specific task.
-   `DELETE /:id`: Delete a specific task.

## 📦 Available Scripts

-   `npm run dev`: Starts the server in development mode with hot-reloading.
-   `npm run build`: Compiles the TypeScript code into JavaScript in the `dist/` directory.
-   `npm start`: Starts the production server from the compiled code in `dist/`.