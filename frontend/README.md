# Task Management System - Frontend

This is the frontend for the Task Management System. It provides a user-friendly interface to interact with the backend API for managing tasks.

## ✨ Features

-   **User-friendly Interface**: Clean and intuitive design for managing tasks.
-   **Authentication**: User registration and login forms with client-side validation.
-   **Task Dashboard**: A central place to view, create, update, and delete tasks.
-   **Protected Routes**: Certain pages are only accessible to authenticated users.
-   **Responsive Design**: Works on a wide range of devices, from desktops to mobile phones.
-   **API Integration**: Communicates with the backend REST API to persist data.

## 🛠️ Technologies Used

This project is built with modern web technologies. The specific stack can vary, but a typical setup includes:

-   **Framework**: [React](https://reactjs.org/)
-   **Build Tool**: [Vite](https://vitejs.dev/) or [Create React App](https://create-react-app.dev/)
-   **Routing**: [React Router](https://reactrouter.com/)
-   **API Communication**: [Axios](https://axios-http.com/) or the native Fetch API
-   **Styling**: (e.g., CSS Modules, Tailwind CSS, Material-UI)
-   **State Management**: (e.g., React Context, Zustand, Redux)

## 🚀 Getting Started

### Prerequisites

-   Node.js (v18 or later recommended)
-   npm or yarn
-   A running instance of the [Task Management System Backend](../backend).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-folder>/frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env.local` file in the `frontend` directory by copying the example file.
    ```bash
    cp .env.example .env.local
    ```
    Update the `.env.local` file to point to your running backend API.

4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application will open in your browser at `http://localhost:3000` (or another port if specified).

## ⚙️ Environment Variables

Create a `.env.local` file in the root of the frontend directory. The variable name depends on the build tool used.

### For Vite

```env
# .env.local
VITE_BACKEND_URL=http://localhost:5001
```

### For Create React App

```env
# .env.local
REACT_APP_BACKEND_URL=http://localhost:5001
```

## 📦 Available Scripts

-   `npm run dev` (or `npm start`): Starts the application in development mode.
-   `npm run build`: Bundles the app for production into the `build` or `dist` folder.
-   `npm run preview`: Serves the production build locally for testing.

## 🤝 Contribution

Contributions are welcome! Please feel free to submit a Pull Request.