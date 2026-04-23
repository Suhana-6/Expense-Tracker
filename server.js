const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Redirect root to login.html
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.use(express.static(path.join(__dirname)));

// Data storage file
const DATA_FILE = path.join(__dirname, 'expenses_data.json');

// Ensure data file exists with proper structure
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ users: {}, expenses: {} }, null, 2));
}

// Helper function to read data
function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        let parsed = JSON.parse(data);
        
        // Migrate old data structure to new structure
        if (!parsed.users || !parsed.expenses) {
            const newData = { users: {}, expenses: {} };
            
            for (const key in parsed) {
                if (key.startsWith('user_')) {
                    if (Array.isArray(parsed[key])) {
                        // This is expenses
                        newData.expenses[key] = parsed[key];
                    } else if (typeof parsed[key] === 'object' && parsed[key].username) {
                        // This is a user
                        newData.users[key] = parsed[key];
                    }
                }
            }
            
            // Save migrated data
            fs.writeFileSync(DATA_FILE, JSON.stringify(newData, null, 2));
            parsed = newData;
        }
        
        // Ensure proper structure
        if (!parsed.users) parsed.users = {};
        if (!parsed.expenses) parsed.expenses = {};
        return parsed;
    } catch (error) {
console.error('Error reading data:', error);
        return { users: {}, expenses: {} };
    }
}

// Helper function to write data
function writeData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
console.error('Error writing data:', error);
    }
}

// API Routes

// Get expenses for a user
app.get('/api/expenses/:userId', (req, res) => {
    const { userId } = req.params;
    console.log('GET /api/expenses for user:', userId);
    const data = readData();
    const userExpenses = data.expenses[userId] || [];
    res.json(userExpenses);
});

// Save expenses for a user
app.post('/api/expenses/:userId', (req, res) => {
    const { userId } = req.params;
    const expenses = req.body;
    console.log('POST /api/expenses for user:', userId);
    const data = readData();
    data.expenses[userId] = Array.isArray(expenses) ? expenses : [];
    writeData(data);
    res.json({ success: true });
});

// Get all users data (for auth)
app.get('/api/users', (req, res) => {
    const data = readData();
    const users = Object.values(data.users || {});
    console.log('GET /api/users - returning', users.length, 'users');
    res.json(users);
});

// Save user data (for auth)
app.post('/api/users', (req, res) => {
    const userData = req.body;
    if (!userData || !userData.id || !userData.username || !userData.password || !userData.email) {
        console.error('POST /api/users - invalid user payload');
        return res.status(400).json({ success: false, message: 'Missing user information' });
    }

    const data = readData();
    const duplicate = Object.values(data.users || {}).find(u => u.username === userData.username && u.id !== userData.id);
    if (duplicate) {
        console.error('POST /api/users - duplicate username');
        return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    console.log('POST /api/users - saving user id:', userData.id);
    data.users[userData.id] = userData;
    writeData(data);
    console.log('User saved successfully');
    res.json({ success: true });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Expense Tracker server running at http://0.0.0.0:${PORT}`);
    console.log('Data is automatically saved to expenses_data.json');
});
