// Database setup script
const mysql = require('mysql2');
const config = require('./config');

// First, connect without specifying a database to create it
const connection = mysql.createConnection({
    host: config.mysql.host,
    user: config.mysql.user,
    password: config.mysql.password,
    multipleStatements: true
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        console.error('\nPlease ensure:');
        console.error('1. MySQL server is running');
        console.error(`2. MySQL root password is correct (currently trying: ${config.mysql.password})`);
        console.error('3. MySQL user has permission to create databases');
        console.error('\nTo fix: Edit config.js and update the MySQL password to match your MySQL root password');
        process.exit(1);
    }
    
    console.log('Connected to MySQL server');
    
    // Create database
    connection.query('CREATE DATABASE IF NOT EXISTS lablink_db2', (err) => {
        if (err) {
            console.error('Error creating database:', err.message);
            connection.end();
            process.exit(1);
        }
        
        console.log('Database created or already exists');
        
        // Use the database
        connection.query('USE lablink_db2', (err) => {
            if (err) {
                console.error('Error using database:', err.message);
                connection.end();
                process.exit(1);
            }
            
            // Create tables - Fully normalized, no auto-increment
            const createTables = `
                CREATE TABLE IF NOT EXISTS users (
                    id INT PRIMARY KEY,
                    username VARCHAR(50) UNIQUE NOT NULL,
                    password VARCHAR(255) NOT NULL,
                    role ENUM('admin', 'teacher', 'student', 'lab_assistant') NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    CHECK (name REGEXP '^[a-zA-Z0-9 ]+$')
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS labs (
                    id INT PRIMARY KEY,
                    name VARCHAR(100) NOT NULL,
                    location VARCHAR(255),
                    capacity INT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS computers (
                    id INT PRIMARY KEY,
                    labId INT NOT NULL,
                    status ENUM('operational', 'maintenance', 'out_of_order') DEFAULT 'operational',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (labId) REFERENCES labs(id) ON DELETE CASCADE ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS maintenance (
                    id INT PRIMARY KEY,
                    computerId INT NOT NULL,
                    reportedBy INT NOT NULL,
                    assignedTo INT,
                    resolvedBy INT,
                    issue TEXT NOT NULL,
                    status ENUM('pending', 'in_progress', 'resolved') DEFAULT 'pending',
                    date DATE NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (computerId) REFERENCES computers(id) ON DELETE CASCADE ON UPDATE CASCADE,
                    FOREIGN KEY (reportedBy) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
                    FOREIGN KEY (assignedTo) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
                    FOREIGN KEY (resolvedBy) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS attendance (
                    id INT PRIMARY KEY,
                    studentId INT NOT NULL,
                    date DATE NOT NULL,
                    status ENUM('present', 'absent') NOT NULL,
                    teacherId INT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (studentId) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
                    FOREIGN KEY (teacherId) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE CASCADE,
                    UNIQUE KEY unique_attendance (studentId, date, teacherId)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS feedback (
                    id INT PRIMARY KEY,
                    userId INT NOT NULL,
                    type VARCHAR(50),
                    message TEXT NOT NULL,
                    date DATE NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
                
                CREATE TABLE IF NOT EXISTS labSchedule (
                    id INT PRIMARY KEY,
                    labId INT NOT NULL,
                    teacherId INT NOT NULL,
                    dayOfWeek VARCHAR(20) NOT NULL,
                    startTime TIME NOT NULL,
                    endTime TIME NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (labId) REFERENCES labs(id) ON DELETE CASCADE ON UPDATE CASCADE,
                    FOREIGN KEY (teacherId) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `;
            
            connection.query(createTables, (err) => {
                if (err) {
                    console.error('Error creating tables:', err.message);
                    connection.end();
                    process.exit(1);
                }
                
                console.log('Tables created or already exist');
                
                // Insert default users if they don't exist
                const insertUsers = `
                    INSERT IGNORE INTO users (id, username, password, role, name) VALUES
                    (1, 'admin', 'admin123', 'admin', 'Administrator'),
                    (2, 'teacher', 'teacher123', 'teacher', 'Teacher User'),
                    (3, 'student', 'student123', 'student', 'Student User'),
                    (4, 'lab_assistant', 'lab123', 'lab_assistant', 'Lab Assistant');
                `;
                
                // Insert sample labs if they don't exist
                const insertLabs = `
                    INSERT IGNORE INTO labs (id, name, location, capacity) VALUES
                    (1, 'Computer Lab 1', 'Building A, Room 101', 30),
                    (2, 'Computer Lab 2', 'Building A, Room 102', 25),
                    (3, 'Computer Lab 3', 'Building B, Room 201', 40);
                `;
                
                // Insert sample computers if they don't exist
                const insertComputers = `
                    INSERT IGNORE INTO computers (id, labId, status) VALUES
                    (1, 1, 'operational'), (2, 1, 'operational'), (3, 1, 'operational'),
                    (4, 2, 'operational'), (5, 2, 'maintenance'), (6, 2, 'operational'),
                    (7, 3, 'operational'), (8, 3, 'operational'), (9, 3, 'out_of_order');
                `;
                
                connection.query(insertUsers, (err) => {
                    if (err) {
                        console.error('Error inserting default users:', err.message);
                        connection.end();
                        process.exit(1);
                    }
                    
                    console.log('Default users created or already exist');
                    
                    // Insert labs
                    connection.query(insertLabs, (err) => {
                        if (err) {
                            console.error('Error inserting labs:', err.message);
                            connection.end();
                            process.exit(1);
                        }
                        
                        console.log('Sample labs created or already exist');
                        
                        // Insert computers
                        connection.query(insertComputers, (err) => {
                            if (err) {
                                console.error('Error inserting computers:', err.message);
                                connection.end();
                                process.exit(1);
                            }
                            
                            console.log('Sample computers created or already exist');
                            console.log('\nDefault login credentials:');
                            console.log('Admin: admin/admin123');
                            console.log('Teacher: teacher/teacher123');
                            console.log('Student: student/student123');
                            console.log('Lab Assistant: lab_assistant/lab123');
                            
                            connection.end();
                            console.log('\nDatabase setup completed successfully!');
                            process.exit(0);
                        });
                    });
                });
            });
        });
    });
});

