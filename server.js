// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Load configuration
const config = require('./config');

// Use connection pool for better reliability
const db = mysql.createPool({
    host: config.mysql.host,
    user: config.mysql.user,
    password: config.mysql.password,
    database: config.mysql.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test the connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        console.error('Please check your MySQL credentials and ensure the database exists.');
    } else {
        console.log('Connected to MySQL database successfully!');
        connection.release();
    }
});

// --- Helper function to get the next ID ---
function getNextId(tableName) {
    return new Promise((resolve, reject) => {
        // Query to find the maximum existing ID in the table
        const query = `SELECT MAX(id) AS maxId FROM ${tableName}`;
        db.query(query, (err, results) => {
            if (err) return reject(err);
            // If no records exist, start at 1. Otherwise, increment the max ID found.
            const nextId = (results[0].maxId || 0) + 1;
            resolve(nextId);
        });
    });
}
// --- End Helper function ---


// Login Endpoint with Role Validation
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;
    
    if (!username || !password || !role) {
        return res.status(400).json({ success: false, message: 'Username, password, and role are required.' });
    }
    
    const query = 'SELECT id, username, role, name FROM users WHERE username = ? AND password = ? AND role = ?';
    db.query(query, [username, password, role], (err, results) => {
        if (err) {
            console.error('Database query failed:', err);
            // Check if it's a connection error
            if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR' || err.code === 'ER_BAD_DB_ERROR') {
                return res.status(500).json({ success: false, message: 'Database connection error. Please contact administrator.' });
            }
            return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
        }
        if (results.length > 0) {
            const user = results[0];
            res.json({ success: true, user: user });
        } else {
            res.status(401).json({ success: false, message: 'Invalid username, password, or role mismatch.' });
        }
    });
});

// Admin Dashboard Endpoints

// Get all users
app.get('/api/users', (req, res) => {
    const query = 'SELECT id, username, role, name FROM users';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve users:', err);
            return res.status(500).json({ error: 'Failed to retrieve users.' });
        }
        res.json(results);
    });
});

// Add a new user (NOW USES getNextId HELPER) with name validation
app.post('/api/users/add', async (req, res) => {
    try {
        const { username, password, role, name } = req.body;
        
        // Validate name - alphanumeric only (letters, numbers, and spaces)
        const namePattern = /^[a-zA-Z0-9 ]+$/;
        if (!name || !namePattern.test(name)) {
            return res.status(400).json({ success: false, message: 'Name must contain only letters, numbers, and spaces.' });
        }
        
        const nextId = await getNextId('users'); // Get next unique ID
        const query = 'INSERT INTO users (id, username, password, role, name) VALUES (?, ?, ?, ?, ?)';
        
        db.query(query, [nextId, username, password, role, name], (err, results) => {
            if (err) {
                console.error('Failed to add new user:', err);
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ success: false, message: 'Username already exists.' });
                }
                return res.status(500).json({ success: false, message: 'Failed to add user.' });
            }
            res.status(201).json({ success: true, message: 'User added successfully!' });
        });
    } catch (err) {
        console.error('Error generating new user ID:', err);
        return res.status(500).json({ success: false, message: 'Server error during ID generation.' });
    }
});

// Delete a user
app.delete('/api/users/delete/:id', (req, res) => {
    const userId = req.params.id;
    const query = 'DELETE FROM users WHERE id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Failed to delete user:', err);
            return res.status(500).json({ success: false, message: 'Failed to delete user.' });
        }
        res.status(200).json({ success: true, message: 'User deleted successfully!' });
    });
});

// Update a user (edit) with name validation
app.put('/api/users/edit/:id', (req, res) => {
    const userId = req.params.id;
    const { username, name, role } = req.body;
    
    // Validate name - alphanumeric only
    const namePattern = /^[a-zA-Z0-9 ]+$/;
    if (!name || !namePattern.test(name)) {
        return res.status(400).json({ success: false, message: 'Name must contain only letters, numbers, and spaces.' });
    }
    
    const query = 'UPDATE users SET username = ?, name = ?, role = ? WHERE id = ?';
    db.query(query, [username, name, role, userId], (err, results) => {
        if (err) {
            console.error('Failed to update user:', err);
            return res.status(500).json({ success: false, message: 'Failed to update user.' });
        }
        res.status(200).json({ success: true, message: 'User updated successfully!' });
    });
});

// Get all computers
app.get('/api/computers', (req, res) => {
    const query = 'SELECT c.*, l.name AS labName FROM computers c JOIN labs l ON c.labId = l.id';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve computers:', err);
            return res.status(500).json({ error: 'Failed to retrieve computers.' });
        }
        res.json(results);
    });
});

// Get all maintenance records
app.get('/api/maintenance', (req, res) => {
    const query = 'SELECT m.*, u.name AS reportedByName FROM maintenance m LEFT JOIN users u ON m.reportedBy = u.id;';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve maintenance records:', err);
            return res.status(500).json({ error: 'Failed to retrieve maintenance records.' });
        }
        res.json(results);
    });
});

// Get all attendance records
app.get('/api/attendance', (req, res) => {
    const query = 'SELECT * FROM attendance';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve attendance records:', err);
            return res.status(500).json({ error: 'Failed to retrieve attendance records.' });
        }
        res.json(results);
    });
});

// Get all feedback records
app.get('/api/feedback', (req, res) => {
    const query = 'SELECT * FROM feedback';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve feedback records:', err);
            return res.status(500).json({ error: 'Failed to retrieve feedback records.' });
        }
        res.json(results);
    });
});

// Get all labs
app.get('/api/labs', (req, res) => {
    const query = 'SELECT * FROM labs';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve labs:', err);
            return res.status(500).json({ error: 'Failed to retrieve labs.' });
        }
        res.json(results);
    });
});

// Get computers for a specific lab
app.get('/api/labs/:labId/computers', (req, res) => {
    const labId = req.params.labId;
    const query = 'SELECT * FROM computers WHERE labId = ?';
    db.query(query, [labId], (err, results) => {
        if (err) {
            console.error('Failed to retrieve computers for lab:', err);
            return res.status(500).json({ error: 'Failed to retrieve computers.' });
        }
        res.json(results);
    });
});

// Get maintenance requests for a specific lab
app.get('/api/maintenance/lab/:labId', (req, res) => {
    const labId = req.params.labId;
    const query = `
        SELECT m.id, m.computerId, m.issue, m.status, m.date,
               u.name AS reportedByName, a.name AS assignedToName, r.name AS resolvedByName
        FROM maintenance m
        JOIN computers c ON m.computerId = c.id
        LEFT JOIN users u ON m.reportedBy = u.id
        LEFT JOIN users a ON m.assignedTo = a.id
        LEFT JOIN users r ON m.resolvedBy = r.id
        WHERE c.labId = ?`;
    db.query(query, [labId], (err, results) => {
        if (err) {
            console.error('Failed to retrieve maintenance issues for lab:', err);
            return res.status(500).json({ error: 'Failed to retrieve maintenance issues.' });
        }
        res.json(results);
    });
});

// Get all lab assistants
app.get('/api/lab-assistants', (req, res) => {
    const query = 'SELECT id, name FROM users WHERE role = "lab_assistant"';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve lab assistants:', err);
            return res.status(500).json({ error: 'Failed to retrieve lab assistants.' });
        }
        res.json(results);
    });
});

// Assign an issue
app.put('/api/maintenance/assign/:id', (req, res) => {
    const issueId = req.params.id;
    const { assignedTo } = req.body;
    const query = 'UPDATE maintenance SET assignedTo = ?, status = "pending" WHERE id = ?';
    db.query(query, [assignedTo, issueId], (err, results) => {
        if (err) {
            console.error('Failed to assign issue:', err);
            return res.status(500).json({ error: 'Failed to assign issue.' });
        }
        res.json({ success: true, message: 'Issue assigned successfully!' });
    });
});

// Resolve an issue
app.put('/api/maintenance/resolve/:id', (req, res) => {
    const issueId = req.params.id;
    const { resolvedBy } = req.body;
    const query = 'UPDATE maintenance SET status = "resolved", resolvedBy = ? WHERE id = ?';
    db.query(query, [resolvedBy, issueId], (err, results) => {
        if (err) {
            console.error('Failed to resolve issue:', err);
            return res.status(500).json({ error: 'Failed to resolve issue.' });
        }
        res.json({ success: true, message: 'Issue resolved successfully!' });
    });
});


// Teacher Dashboard Endpoints
app.get('/api/schedule/teacher/:id', (req, res) => {
    const teacherId = req.params.id;
    const query = 'SELECT * FROM labSchedule WHERE teacherId = ?';
    db.query(query, [teacherId], (err, results) => {
        if (err) {
            console.error('Failed to retrieve teacher schedule:', err);
            return res.status(500).json({ error: 'Failed to retrieve schedule.' });
        }
        res.json(results);
    });
});

app.get('/api/maintenance/reported-by/:id', (req, res) => {
    const reportedBy = req.params.id;
    const query = 'SELECT * FROM maintenance WHERE reportedBy = ? AND status = "pending"';
    db.query(query, [reportedBy], (err, results) => {
        if (err) {
            console.error('Failed to retrieve pending maintenance:', err);
            return res.status(500).json({ error: 'Failed to retrieve pending requests.' });
        }
        res.json(results);
    });
});

// New Endpoint for Lab Assistant Assignments
app.get('/api/maintenance/assigned-to/:id', (req, res) => {
    const userId = req.params.id;
    // Note: We select all fields needed for the frontend display
    const query = 'SELECT id, computerId, issue, status, date FROM maintenance WHERE assignedTo = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Failed to retrieve LA assignments:', err);
            return res.status(500).json({ error: 'Failed to retrieve assignments.' });
        }
        res.json(results);
    });
});

app.get('/api/students', (req, res) => {
    const query = 'SELECT * FROM users WHERE role = "student"';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve students:', err);
            return res.status(500).json({ error: 'Failed to retrieve students.' });
        }
        res.json(results);
    });
});

// Mark student attendance (NOW USES getNextId HELPER)
app.post('/api/attendance/mark', async (req, res) => {
    try {
        const { records, teacherId } = req.body;
        const date = new Date().toISOString().slice(0, 10);
        if (!records || records.length === 0) {
            return res.status(400).json({ success: false, message: 'No records provided.' });
        }

        const baseId = await getNextId('attendance');
        const values = records.map((r, index) => [baseId + index, r.studentId, date, r.status, teacherId]);
        
        const query = 'INSERT INTO attendance (id, studentId, date, status, teacherId) VALUES ?';
        db.query(query, [values], (err, results) => {
            if (err) {
                console.error('Failed to insert attendance records:', err);
                return res.status(500).json({ success: false, message: 'Failed to submit attendance.' });
            }
            res.json({ success: true, message: 'Attendance submitted successfully.' });
        });
    } catch (err) {
        console.error('Error generating new attendance ID:', err);
        return res.status(500).json({ success: false, message: 'Server error during ID generation.' });
    }
});

app.get('/api/computers/operational', (req, res) => {
    const query = 'SELECT id FROM computers WHERE status = "operational"';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Failed to retrieve operational computers:', err);
            return res.status(500).json({ error: 'Failed to retrieve computers.' });
        }
        res.json(results);
    });
});

// Report an issue (NOW USES getNextId HELPER)
app.post('/api/report-issue', async (req, res) => {
    try {
        const { computerId, issue, reportedBy } = req.body;
        const date = new Date().toISOString().slice(0, 10);
        const nextId = await getNextId('maintenance');

        const query = 'INSERT INTO maintenance (id, computerId, reportedBy, issue, status, date) VALUES (?, ?, ?, ?, "pending", ?)';
        db.query(query, [nextId, computerId, reportedBy, issue, date], (err, results) => {
            if (err) {
                console.error('Failed to insert maintenance record:', err);
                return res.status(500).json({ success: false, message: 'Failed to report issue.' });
            }
            res.json({ success: true, message: 'Issue reported successfully.' });
        });
    } catch (err) {
        console.error('Error generating new maintenance ID:', err);
        return res.status(500).json({ success: false, message: 'Server error during ID generation.' });
    }
});

// Student Dashboard Endpoints
app.get('/api/attendance/student/:id', (req, res) => {
    const studentId = req.params.id;
    const query = 'SELECT * FROM attendance WHERE studentId = ?';
    db.query(query, [studentId], (err, results) => {
        if (err) {
            console.error('Failed to retrieve student attendance:', err);
            return res.status(500).json({ error: 'Failed to retrieve attendance data.' });
        }
        res.json(results);
    });
});

// Submit feedback (NOW USES getNextId HELPER)
app.post('/api/feedback/submit', async (req, res) => {
    try {
        const { userId, message, type } = req.body;
        const date = new Date().toISOString().slice(0, 10);
        const nextId = await getNextId('feedback');
        
        const query = 'INSERT INTO feedback (id, userId, type, message, date) VALUES (?, ?, ?, ?, ?)';
        db.query(query, [nextId, userId, type, message, date], (err, results) => {
            if (err) {
                console.error('Failed to submit feedback:', err);
                return res.status(500).json({ success: false, message: 'Failed to submit feedback.' });
            }
            res.json({ success: true, message: 'Feedback submitted successfully.' });
        });
    } catch (err) {
        console.error('Error generating new feedback ID:', err);
        return res.status(500).json({ success: false, message: 'Server error during ID generation.' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});