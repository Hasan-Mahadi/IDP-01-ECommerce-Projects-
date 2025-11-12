const db = require('../config/database');
const { hashPassword, comparePassword } = require('../config/database');

class User {
    static async create(userData) {
        const { userId, username, email, password, role, firstName, lastName, phone, address } = userData;
        const hashedPassword = await hashPassword(password);
        
        const result = await db.executeQuery(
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
        
        return result;
    }

    static async findByUsername(username) {
        const result = await db.executeQuery(
            'SELECT * FROM users WHERE username = :username',
            { username }
        );
        
        return result.rows[0] || null;
    }

    static async findByEmail(email) {
        const result = await db.executeQuery(
            'SELECT * FROM users WHERE email = :email',
            { email }
        );
        
        return result.rows[0] || null;
    }

    static async findById(userId) {
        const result = await db.executeQuery(
            'SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at FROM users WHERE user_id = :userId',
            { userId }
        );
        
        return result.rows[0] || null;
    }

    static async findAll(filter = {}) {
        let sql = 'SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at FROM users WHERE 1=1';
        const params = {};
        
        if (filter.role) {
            sql += ' AND role = :role';
            params.role = filter.role;
        }
        
        if (filter.search) {
            sql += ' AND (username LIKE :search OR email LIKE :search OR first_name LIKE :search OR last_name LIKE :search)';
            params.search = `%${filter.search}%`;
        }
        
        sql += ' ORDER BY created_at DESC';
        
        const result = await db.executeQuery(sql, params);
        return result.rows;
    }

    static async update(userId, updateData) {
        const { firstName, lastName, phone, address, isActive } = updateData;
        
        let sql = `UPDATE users 
                   SET first_name = COALESCE(:firstName, first_name),
                       last_name = COALESCE(:lastName, last_name),
                       phone = COALESCE(:phone, phone),
                       address = COALESCE(:address, address)`;
        const params = { userId, firstName, lastName, phone, address };
        
        if (isActive !== undefined) {
            sql += ', is_active = :isActive';
            params.isActive = isActive ? 1 : 0;
        }
        
        sql += ', updated_at = CURRENT_TIMESTAMP WHERE user_id = :userId';
        
        const result = await db.executeQuery(sql, params);
        return result;
    }

    static async deactivate(userId) {
        const result = await db.executeQuery(
            'UPDATE users SET is_active = 0 WHERE user_id = :userId',
            { userId }
        );
        
        return result;
    }

    static async verifyPassword(password, hashedPassword) {
        return await comparePassword(password, hashedPassword);
    }
}

module.exports = User;