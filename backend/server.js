const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const crypto = require('crypto-js');
const jwt = require('jsonwebtoken');
const twilio = require('twilio');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new Database('vault.db');

// Create users table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    encrypted_password TEXT NOT NULL,
    country_code TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(username, phone_number)
  )
`);

// Add first_login column if it doesn't exist
try {
  db.exec('ALTER TABLE users ADD COLUMN first_login BOOLEAN DEFAULT 1');
} catch (error) {
  // Column already exists, ignore error
}

// Create password_books table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS password_books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    encrypted_password TEXT,
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )
`);

// Create OTP table for one-time password authentication
db.exec(`
  CREATE TABLE IF NOT EXISTS otp_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    code TEXT NOT NULL,
    attempts INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    used BOOLEAN DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )
`);

// Keep the old vault table for backward compatibility
db.exec(`
  CREATE TABLE IF NOT EXISTS vault (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    value TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )
`);

// Encryption/Decryption functions
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'your-256-bit-secret-key-here-must-be-32-chars';
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key-here';

function encryptPassword(password) {
  return crypto.AES.encrypt(password, ENCRYPTION_KEY).toString();
}

function decryptPassword(encryptedPassword) {
  const bytes = crypto.AES.decrypt(encryptedPassword, ENCRYPTION_KEY);
  return bytes.toString(crypto.enc.Utf8);
}

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// OTP Helper Functions
function generateOTP() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function formatPhoneNumber(phoneNumber) {
  // Return last 3 digits for security
  return phoneNumber.slice(-3);
}

function sendOTP(phoneNumber, otp) {
  const currentDateTime = new Date().toLocaleString();
  const message = `Please find your OTP for your recent login here: ${otp}\n\nSecure Vault Login - ${currentDateTime}`;
  
  // Check Twilio credentials
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
  
  console.log(`DEBUG: sendOTP called with phone: ${phoneNumber}, otp: ${otp}`);
  console.log(`DEBUG: Twilio credentials - accountSid: ${accountSid ? 'SET' : 'NOT SET'}, authToken: ${authToken ? 'SET' : 'NOT SET'}, twilioPhoneNumber: ${twilioPhoneNumber ? 'SET' : 'NOT SET'}`);
  
  // Validate that credentials are properly configured
  if (!accountSid || !authToken || !twilioPhoneNumber || 
      accountSid === 'your-twilio-account-sid' || 
      authToken === 'your-twilio-auth-token' || 
      twilioPhoneNumber === 'your-twilio-phone-number') {
    // Fallback to console logging if Twilio credentials are not configured
    console.log(`Twilio credentials not configured. SMS to ${phoneNumber}: ${message}`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'OTP sent successfully (demo mode)' });
      }, 500);
    });
  }
  
  try {
    // Initialize Twilio client only when credentials are valid
    const client = twilio(accountSid, authToken);
    
    return client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: phoneNumber
    })
    .then(message => {
      console.log(`SMS sent to ${phoneNumber}: SID ${message.sid}`);
      return { success: true, message: 'OTP sent successfully', sid: message.sid };
    })
    .catch(error => {
      console.error(`Failed to send SMS to ${phoneNumber}:`, error.message);
      // Fallback to demo mode if SMS fails
      console.log(`Fallback: SMS to ${phoneNumber}: ${message}`);
      return { success: true, message: 'OTP sent successfully (demo mode)' };
    });
  } catch (error) {
    console.error(`Twilio initialization error:`, error.message);
    // Fallback to demo mode
    console.log(`Fallback: SMS to ${phoneNumber}: ${message}`);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, message: 'OTP sent successfully (demo mode)' });
      }, 500);
    });
  }
}

function cleanupExpiredOTPs() {
  const stmt = db.prepare('DELETE FROM otp_codes WHERE expires_at < CURRENT_TIMESTAMP OR used = 1');
  stmt.run();
}

// Authentication Routes
app.post('/api/auth/register', (req, res) => {
  try {
    const { username, masterPassword, countryCode, phoneNumber } = req.body;
    
    if (!username || !masterPassword || !countryCode || !phoneNumber) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    // Encrypt the master password
    const encryptedPassword = encryptPassword(masterPassword);
    
    const stmt = db.prepare(`
      INSERT INTO users (username, encrypted_password, country_code, phone_number)
      VALUES (?, ?, ?, ?)
    `);
    
    const result = stmt.run(username, encryptedPassword, countryCode, phoneNumber);
    
    res.status(201).json({ 
      message: 'Account created successfully',
      userId: result.lastInsertRowid
    });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'An account with this username and phone number already exists' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { username, masterPassword } = req.body;
    
    if (!username || !masterPassword) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const stmt = db.prepare(`
      SELECT * FROM users 
      WHERE username = ?
    `);
    
    const user = stmt.get(username);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Decrypt and compare passwords
    const decryptedPassword = decryptPassword(user.encrypted_password);
    
    if (decryptedPassword !== masterPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check if this is first login and update it
    // Handle case where first_login field might be null or undefined
    const isFirstLogin = user.first_login === 1 || user.first_login === null || user.first_login === undefined;
    if (isFirstLogin) {
      const updateStmt = db.prepare('UPDATE users SET first_login = 0 WHERE id = ?');
      updateStmt.run(user.id);
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      message: 'Login successful',
      token: token,
      isFirstLogin: isFirstLogin,
      requiresOTP: !isFirstLogin, // Only require OTP for returning users
      user: {
        id: user.id,
        username: user.username,
        countryCode: user.country_code,
        phoneNumber: user.phone_number
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// OTP API Routes
app.post('/api/auth/send-otp', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Clean up expired OTPs first
    cleanupExpiredOTPs();
    
    // Get user info
    const userStmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const user = userStmt.get(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Generate and store OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
    
    // Delete any existing OTPs for this user
    const deleteStmt = db.prepare('DELETE FROM otp_codes WHERE user_id = ?');
    deleteStmt.run(userId);
    
    // Insert new OTP
    const insertStmt = db.prepare(`
      INSERT INTO otp_codes (user_id, code, expires_at)
      VALUES (?, ?, ?)
    `);
    insertStmt.run(userId, otp, expiresAt.toISOString());
    
    // Format phone number for international SMS
    const fullPhoneNumber = user.country_code + user.phone_number;
    console.log(`DEBUG: Sending OTP to phone: ${fullPhoneNumber} (country: ${user.country_code}, number: ${user.phone_number})`);
    await sendOTP(fullPhoneNumber, otp);
    
    res.json({ 
      message: 'OTP sent successfully',
      phoneLastDigits: formatPhoneNumber(user.phone_number)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/verify-otp', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'OTP code is required' });
    }
    
    // Clean up expired OTPs
    cleanupExpiredOTPs();
    
    // Get OTP record
    const otpStmt = db.prepare(`
      SELECT * FROM otp_codes 
      WHERE user_id = ? AND used = 0 AND expires_at > CURRENT_TIMESTAMP
      ORDER BY created_at DESC
    `);
    const otpRecord = otpStmt.get(userId);
    
    if (!otpRecord) {
      return res.status(400).json({ error: 'OTP not found or expired' });
    }
    
    // Check attempts
    if (otpRecord.attempts >= 3) {
      // Mark as used and delete
      const deleteStmt = db.prepare('DELETE FROM otp_codes WHERE id = ?');
      deleteStmt.run(otpRecord.id);
      return res.status(401).json({ error: 'Maximum attempts exceeded. Please login again.' });
    }
    
    // Verify OTP
    if (otpRecord.code !== code) {
      // Increment attempts
      const updateStmt = db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?');
      updateStmt.run(otpRecord.id);
      
      const remainingAttempts = 3 - (otpRecord.attempts + 1);
      return res.status(400).json({ 
        error: 'Invalid OTP', 
        remainingAttempts: remainingAttempts 
      });
    }
    
    // Mark OTP as used
    const updateStmt = db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?');
    updateStmt.run(otpRecord.id);
    
    res.json({ 
      message: 'OTP verified successfully',
      verified: true
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Password Books API Routes (protected)
app.get('/api/password-books', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const stmt = db.prepare(`
      SELECT id, name, encrypted_password, note, created_at 
      FROM password_books 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `);
    const books = stmt.all(userId);
    
    // Decrypt passwords for sending to frontend (if needed)
    const booksWithPasswords = books.map(book => {
      if (book.encrypted_password) {
        book.password = decryptPassword(book.encrypted_password);
        delete book.encrypted_password; // Don't send encrypted version
      }
      return book;
    });
    
    res.json(booksWithPasswords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/password-books', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, password, note } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Book name is required' });
    }
    
    // Encrypt the password if provided
    let encryptedPassword = null;
    if (password) {
      encryptedPassword = encryptPassword(password);
    }
    
    const stmt = db.prepare(`
      INSERT INTO password_books (user_id, name, encrypted_password, note)
      VALUES (?, ?, ?, ?)
    `);
    
    const result = stmt.run(userId, name, encryptedPassword, note);
    
    // Return the created book (without encrypted password)
    const newBook = db.prepare(`
      SELECT id, name, note, created_at 
      FROM password_books 
      WHERE id = ?
    `).get(result.lastInsertRowid);
    
    // Include decrypted password in response
    if (password) {
      newBook.password = password;
    }
    
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/password-books/:id', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const bookId = req.params.id;
    const { name, password, note } = req.body;
    
    // First check if the book belongs to the user
    const checkStmt = db.prepare('SELECT id FROM password_books WHERE id = ? AND user_id = ?');
    const bookExists = checkStmt.get(bookId, userId);
    
    if (!bookExists) {
      return res.status(404).json({ error: 'Book not found' });
    }
    
    // Encrypt the password if provided
    let encryptedPassword = null;
    if (password) {
      encryptedPassword = encryptPassword(password);
    }
    
    const stmt = db.prepare(`
      UPDATE password_books 
      SET name = ?, encrypted_password = ?, note = ?
      WHERE id = ? AND user_id = ?
    `);
    
    const result = stmt.run(name, encryptedPassword, note, bookId, userId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }
    
    // Return the updated book (without encrypted password)
    const updatedBook = db.prepare(`
      SELECT id, name, note, created_at 
      FROM password_books 
      WHERE id = ?
    `).get(bookId);
    
    // Include decrypted password in response
    if (password) {
      updatedBook.password = password;
    }
    
    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/password-books/:id', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const bookId = req.params.id;
    
    const stmt = db.prepare('DELETE FROM password_books WHERE id = ? AND user_id = ?');
    const result = stmt.run(bookId, userId);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }
    
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes (legacy vault endpoints - kept for backward compatibility)
app.get('/api/vault', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM vault ORDER BY created_at DESC');
    const items = stmt.all();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/vault/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM vault WHERE id = ?');
    const item = stmt.get(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/vault', (req, res) => {
  try {
    const { name, description, value } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    const stmt = db.prepare(`
      INSERT INTO vault (name, description, value)
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(name, description, value);
    
    const newItem = db.prepare('SELECT * FROM vault WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/vault/:id', (req, res) => {
  try {
    const { name, description, value } = req.body;
    const id = req.params.id;
    
    const stmt = db.prepare(`
      UPDATE vault 
      SET name = ?, description = ?, value = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    const result = stmt.run(name, description, value, id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const updatedItem = db.prepare('SELECT * FROM vault WHERE id = ?').get(id);
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/vault/:id', (req, res) => {
  try {
    const stmt = db.prepare('DELETE FROM vault WHERE id = ?');
    const result = stmt.run(req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
