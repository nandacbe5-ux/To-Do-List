const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const app = express();
const PORT = 3000;

// Middleware configuration
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Connect to local MongoDB instance
mongoose.connect('mongodb://127.0.0.1:27017/workspace_db')
    .then(() => console.log('Successfully connected to MongoDB.'))
    .catch(err => console.error('MongoDB connection error:', err));

// Define the Data Schema and Model
const todoSchema = new mongoose.Schema({
    text: { type: String, required: true },
    priority: { type: String, default: 'medium' },
    completed: { type: Boolean, default: false }
});

// Customize JSON transformation to map MongoDB "_id" to "id" for frontend compatibility
todoSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString();
        delete returnedObject._id;
        delete returnedObject.__v;
    }
});

const Todo = mongoose.model('Todo', todoSchema);

// GET: Fetch all tasks from MongoDB
app.get('/api/todos', async (req, res) => {
    try {
        const todos = await Todo.find({});
        res.json(todos);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch tasks." });
    }
});

// POST: Add a new task to MongoDB
app.post('/api/todos', async (req, res) => {
    const { text, priority } = req.body;
    if (!text) {
        return res.status(400).json({ error: "Task text is required." });
    }

    try {
        const newTodo = new Todo({ text, priority });
        const savedTodo = await Todo.create(newTodo);
        res.status(201).json(savedTodo);
    } catch (err) {
        res.status(500).json({ error: "Failed to create task." });
    }
});

// PUT: Update task parameters in MongoDB
app.put('/api/todos/:id', async (req, res) => {
    const { id } = req.params;
    const { text, priority, completed } = req.body;

    try {
        const updateData = {};
        if (text !== undefined) updateData.text = text;
        if (priority !== undefined) updateData.priority = priority;
        if (completed !== undefined) updateData.completed = completed;

        const updatedTodo = await Todo.findByIdAndUpdate(id, updateData, { new: true });
        
        if (!updatedTodo) {
            return res.status(404).json({ error: "Task not found." });
        }
        res.json(updatedTodo);
    } catch (err) {
        res.status(500).json({ error: "Failed to update task." });
    }
});

// DELETE: Remove a task from MongoDB
app.delete('/api/todos/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const deletedTodo = await Todo.findByIdAndDelete(id);
        if (!deletedTodo) {
            return res.status(404).json({ error: "Task not found." });
        }
        res.json({ success: true, message: "Task removed from database." });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete task." });
    }
});

app.listen(PORT, () => {
    console.log(`Dept. of Electronics Server active at http://localhost:${PORT}`);
});
