const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cors());

// Initialize SQLite database
const db = new sqlite3.Database('./tasks.db', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            completed INTEGER DEFAULT 0
        )`);
    }
});

// GET /tasks - List all tasks
app.get('/tasks', (req, res) => {
    db.all("SELECT * FROM tasks", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // Convert completed from 0/1 to boolean
        const tasks = rows.map(task => ({
            ...task,
            completed: !!task.completed
        }));
        res.json(tasks);
    });
});

// POST /tasks - Add a task
app.post('/tasks', (req, res) => {
    const { title, description } = req.body;
    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    const sql = "INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)";
    const params = [title, description || '', 0];
    
    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            id: this.lastID,
            title,
            description: description || '',
            completed: false
        });
    });
});

// PUT /tasks/:id - Edit a task
app.put('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { title, description, completed } = req.body;

    // First check if task exists
    db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, task) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        const sql = `UPDATE tasks SET 
            title = COALESCE(?, title), 
            description = COALESCE(?, description), 
            completed = COALESCE(?, completed) 
            WHERE id = ?`;
        
        // Convert boolean completed to 0/1 if provided
        let completedVal = undefined;
        if (completed !== undefined) completedVal = completed ? 1 : 0;

        const params = [title, description, completedVal, id];

        db.run(sql, params, function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            // Return updated task
             db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, updatedTask) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({
                    ...updatedTask,
                    completed: !!updatedTask.completed
                });
            });
        });
    });
});

// DELETE /tasks/:id - Delete a task
app.delete('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    db.run("DELETE FROM tasks WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Task not found' });
        
        res.status(204).send();
    });
});

app.listen(port, () => {
    console.log(`Todo app listening at http://localhost:${port}`);
});