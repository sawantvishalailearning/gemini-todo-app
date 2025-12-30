# Todo App

A simple Node.js To-Do application using Express.js and SQLite for persistent storage.

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Start the server:
    ```bash
    npm start
    ```

    The application will create a `tasks.db` SQLite file in the root directory if it doesn't exist.

## API Endpoints

-   **GET /tasks**: List all tasks.
-   **POST /tasks**: Add a new task.
    -   Body: `{ "title": "Task Title", "description": "Task description" }`
    -   `title` is required.
    -   `description` is optional.
-   **PUT /tasks/:id**: Update a task.
    -   Body: `{ "title": "New Title", "description": "New description", "completed": true }`
    -   All fields are optional; only provided fields will be updated.
-   **DELETE /tasks/:id**: Delete a task.