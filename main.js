import express from 'express';
import fs from 'fs';

const app = express();
const FILE = './users.json';

app.use(express.json());

// read users from file
const readUsers = () => {
    if (!fs.existsSync(FILE)) return {};
    const data = fs.readFileSync(FILE, 'utf8');
    return data ? JSON.parse(data) : {};
};

// save users
const saveUsers = (users) => {
    fs.writeFileSync(FILE, JSON.stringify(users));
};

//Create User
app.post('/user', (req, res) => {
    const users = readUsers();
    const newUser = req.body;

    // check email exists
    for (const id in users) {
        if (users[id].email === newUser.email) {
            return res.send('Email already exists');
        }
    }

    const id = Date.now();
    newUser.id = id;
    users[id] = newUser;

    saveUsers(users);
    res.send('User added');
});

//Get All Users
app.get('/user', (req, res) => {
    res.json(readUsers());
});

//Get User by Name
app.get('/user/getByName', (req, res) => {
    const users = readUsers();
    const { name } = req.query;

    for (const id in users) {
        if (users[id].name === name) {
            return res.json(users[id]);
        }
    }

    res.send('User not found');
});

//Filter Users by Age
app.get('/user/filter', (req, res) => {
    const users = readUsers();
    const minAge = Number(req.query.age);
    const result = {};

    for (const id in users) {
        if (users[id].age >= minAge) {
            result[id] = users[id];
        }
    }

    res.json(result);
});

//Get User by ID
app.get('/user/:id', (req, res) => {
    const users = readUsers();
    const { id } = req.params;

    if (!users[id]) {
        return res.send('User not found');
    }

    res.json(users[id]);
});

//Update User
app.patch('/user/:id', (req, res) => {
    const users = readUsers();
    const { id } = req.params;
    const updates = req.body;

    if (!users[id]) {
        return res.send('User not found');
    }

    if (updates.name) users[id].name = updates.name;
    if (updates.age) users[id].age = updates.age;
    if (updates.email) users[id].email = updates.email;

    saveUsers(users);
    res.send('User updated');
});

//Delete User
app.delete('/user/:id', (req, res) => {
    const users = readUsers();
    const { id } = req.params;

    if (!users[id]) {
        return res.send('User not found');
    }

    delete users[id];
    saveUsers(users);
    res.send('User deleted');
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});
