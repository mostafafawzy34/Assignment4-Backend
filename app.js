const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.json());

const filePath = './users.json';

const readUsers = () => {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        return []; 
    }
};

const writeUsers = (data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// 1. ADD USER (POST /user)
app.post('/user', (req, res) => {
    const users = readUsers();
    const { name, age, email } = req.body;

    // Task 1: Check if email exists before adding
    if (users.find(u => u.email === email)) {
        return res.json({ message: "Email already exists." });
    }

    const newUser = { id: users.length + 1, name, age, email };
    users.push(newUser);
    writeUsers(users);
    res.json({ message: "User added successfully." });
});

// 2. UPDATE USER (PATCH /user/:id)
app.patch('/user/:id', (req, res) => {
    const users = readUsers();
    const id = parseInt(req.params.id);
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
        return res.json({ message: "User ID not found." });
    }

    users[index] = { ...users[index], ...req.body };
    writeUsers(users);

    // Dynamic message: if you update age, it says "User age updated successfully."
    const updatedField = Object.keys(req.body)[0] || "data";
    res.json({ message: `User ${updatedField} updated successfully.` });
});

// 3. DELETE USER (DELETE /user/:id)
app.delete('/user/:id', (req, res) => {
    let users = readUsers();
    const id = parseInt(req.params.id) || parseInt(req.body.id);
    const exists = users.find(u => u.id === id);

    if (!exists) {
        return res.json({ message: "User ID not found." });
    }

    users = users.filter(u => u.id !== id);
    writeUsers(users);
    res.json({ message: "User deleted successfully." });
});

// 4. GET BY NAME (GET /user/getByName)
app.get('/user/getByName', (req, res) => {
    const users = readUsers();
    const user = users.find(u => u.name === req.query.name);
    
    if (!user) return res.json({ message: "User name not found." });
    res.json(user);
});

// 5. GET ALL USERS (GET /user)
app.get('/user', (req, res) => {
    res.json(readUsers());
});

// 6. FILTER BY MIN AGE (GET /user/filter)
app.get('/user/filter', (req, res) => {
    const users = readUsers();
    const minAge = parseInt(req.query.minAge);
    const filtered = users.filter(u => u.age >= minAge);

    if (filtered.length === 0) return res.json({ message: "no user found" });
    res.json(filtered);
});

// 7. GET USER BY ID (GET /user/:id)
app.get('/user/:id', (req, res) => {
    const users = readUsers(); 
    const id = parseInt(req.params.id); 
    const user = users.find(u => u.id === id);

    if (user) {
        res.json(user); 
    } else {
        res.json({ message: "User not found." });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));
