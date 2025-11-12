const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const auth = require('../middleware/auth');

async function register(data, callback) {
    try {
        const { username, email, password, firstName, lastName, phone, address, role = 'customer' } = data.payload;
        
        // Validation
        if (!username || !email || !password || !firstName || !lastName) {
            return callback(400, { error: 'Missing required fields' });
        }
        
        if (!['admin', 'seller', 'customer', 'service'].includes(role)) {
            return callback(400, { error: 'Invalid role' });
        }
        
        // Check if user already exists
        const existingUser = await db.executeQuery(
            'SELECT user_id FROM users WHERE username = :username OR email = :email',
            { username, email }
        );
        
        if (existingUser.rows.length > 0) {
            return callback(409, { error: 'Username or email already exists' });
        }
        
        // Hash password and create user
        const hashedPassword = await db.hashPassword(password);
        const userId = uuidv4();
        
        await db.executeQuery(
            `INSERT INTO users (user_id, username, email, password_hash, role, first_name, last_name, phone, address) 
             VALUES (:userId, :username, :email, :passwordHash, :role, :firstName, :lastName, :phone, :address)`,
            {
                userId,
                username,
                email,
                passwordHash: hashedPassword,
                role,
                firstName,
                lastName,
                phone: phone || null,
                address: address || null
            }
        );
        
        callback(201, { 
            message: 'User registered successfully',
            user: { userId, username, email, role, firstName, lastName }
        });
    } catch (error) {
        console.error('Registration error:', error);
        callback(500, { error: 'Internal server error' });
    }
}

async function login(data, callback) {
    try {
        const { username, password } = data.payload;
        
        if (!username || !password) {
            return callback(400, { error: 'Username and password required' });
        }
        
        // Find user
        const result = await db.executeQuery(
            `SELECT user_id, username, email, password_hash, role, first_name, last_name, is_active 
             FROM users WHERE username = :username OR email = :username`,
            { username }
        );
        
        if (result.rows.length === 0) {
            return callback(401, { error: 'Invalid credentials' });
        }
        
        const user = result.rows[0];
        
        if (!user.IS_ACTIVE) {
            return callback(401, { error: 'Account is deactivated' });
        }
        
        // Verify password
        const isValidPassword = await db.comparePassword(password, user.PASSWORD_HASH);
        
        if (!isValidPassword) {
            return callback(401, { error: 'Invalid credentials' });
        }
        
        // Generate token
        const token = auth.generateToken(user);
        
        callback(200, {
            message: 'Login successful',
            token,
            user: {
                userId: user.USER_ID,
                username: user.USERNAME,
                email: user.EMAIL,
                role: user.ROLE,
                firstName: user.FIRST_NAME,
                lastName: user.LAST_NAME
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        callback(500, { error: 'Internal server error' });
    }
}

module.exports = {
    register,
    login
};