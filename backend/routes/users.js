// const db = require('../config/database');
// const auth = require('../middleware/auth');

// async function getUsers(data, callback) {
//     try {
//         const authError = await auth.requireAdmin(data, callback);
//         if (authError) return;
        
//         const { role, search } = data.query;
        
//         let sql = `SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at 
//                    FROM users WHERE 1=1`;
//         const params = {};
        
//         if (role) {
//             sql += ' AND role = :role';
//             params.role = role;
//         }
        
//         if (search) {
//             sql += ' AND (username LIKE :search OR email LIKE :search OR first_name LIKE :search OR last_name LIKE :search)';
//             params.search = `%${search}%`;
//         }
        
//         sql += ' ORDER BY created_at DESC';
        
//         const result = await db.executeQuery(sql, params);
        
//         callback(200, { 
//             users: result.rows,
//             count: result.rows.length
//         });
//     } catch (error) {
//         console.error('Get users error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function getUser(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const userId = data.path.split('/')[1];
//         const { role, userId: currentUserId } = data.user;
        
//         // Users can only view their own profile unless admin
//         if (role !== 'admin' && userId !== currentUserId) {
//             return callback(403, { error: 'Not authorized to view this user' });
//         }
        
//         const result = await db.executeQuery(
//             `SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at 
//              FROM users WHERE user_id = :userId`,
//             { userId }
//         );
        
//         if (result.rows.length === 0) {
//             return callback(404, { error: 'User not found' });
//         }
        
//         callback(200, { user: result.rows[0] });
//     } catch (error) {
//         console.error('Get user error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function updateUser(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const userId = data.path.split('/')[1];
//         const { firstName, lastName, phone, address, isActive } = data.payload;
//         const { role, userId: currentUserId } = data.user;
        
//         // Users can only update their own profile unless admin
//         if (role !== 'admin' && userId !== currentUserId) {
//             return callback(403, { error: 'Not authorized to update this user' });
//         }
        
//         let sql = `UPDATE users 
//                    SET first_name = COALESCE(:firstName, first_name),
//                        last_name = COALESCE(:lastName, last_name),
//                        phone = COALESCE(:phone, phone),
//                        address = COALESCE(:address, address)`;
//         const params = { userId, firstName, lastName, phone, address };
        
//         // Only admin can update is_active
//         if (role === 'admin' && isActive !== undefined) {
//             sql += ', is_active = :isActive';
//             params.isActive = isActive ? 1 : 0;
//         }
        
//         sql += ', updated_at = CURRENT_TIMESTAMP WHERE user_id = :userId';
        
//         const result = await db.executeQuery(sql, params);
        
//         if (result.rowsAffected === 0) {
//             return callback(404, { error: 'User not found' });
//         }
        
//         callback(200, { message: 'User updated successfully' });
//     } catch (error) {
//         console.error('Update user error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function deleteUser(data, callback) {
//     try {
//         const authError = await auth.requireAdmin(data, callback);
//         if (authError) return;
        
//         const userId = data.path.split('/')[1];
        
//         // Prevent self-deletion
//         if (userId === data.user.userId) {
//             return callback(400, { error: 'Cannot delete your own account' });
//         }
        
//         const result = await db.executeQuery(
//             'UPDATE users SET is_active = 0 WHERE user_id = :userId',
//             { userId }
//         );
        
//         if (result.rowsAffected === 0) {
//             return callback(404, { error: 'User not found' });
//         }
        
//         callback(200, { message: 'User deactivated successfully' });
//     } catch (error) {
//         console.error('Delete user error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// module.exports = {
//     getUsers,
//     getUser,
//     updateUser,
//     deleteUser
// };


const db = require('../config/database');
const auth = require('../middleware/auth');

async function getUsers(data, callback) {
    try {
        const user = await auth.requireAdmin(data);
        
        const { role, search } = data.query;
        
        let sql = `SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at 
                   FROM users WHERE 1=1`;
        const params = {};
        
        if (role) {
            sql += ' AND role = :role';
            params.role = role;
        }
        
        if (search) {
            sql += ' AND (username LIKE :search OR email LIKE :search OR first_name LIKE :search OR last_name LIKE :search)';
            params.search = `%${search}%`;
        }
        
        sql += ' ORDER BY created_at DESC';
        
        const result = await db.executeQuery(sql, params);
        
        callback(200, { 
            users: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Get users error:', error);
        callback(401, { error: error.message });
    }
}

async function getUser(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const userId = data.path.split('/')[1];
        
        // Users can only view their own profile unless admin
        if (user.role !== 'admin' && userId !== user.userId) {
            return callback(403, { error: 'Not authorized to view this user' });
        }
        
        const result = await db.executeQuery(
            `SELECT user_id, username, email, role, first_name, last_name, phone, address, is_active, created_at 
             FROM users WHERE user_id = :userId`,
            { userId }
        );
        
        if (result.rows.length === 0) {
            return callback(404, { error: 'User not found' });
        }
        
        callback(200, { user: result.rows[0] });
    } catch (error) {
        console.error('Get user error:', error);
        callback(401, { error: error.message });
    }
}

async function updateUser(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const userId = data.path.split('/')[1];
        const { firstName, lastName, phone, address, isActive } = data.payload;
        
        // Users can only update their own profile unless admin
        if (user.role !== 'admin' && userId !== user.userId) {
            return callback(403, { error: 'Not authorized to update this user' });
        }
        
        let sql = `UPDATE users 
                   SET first_name = COALESCE(:firstName, first_name),
                       last_name = COALESCE(:lastName, last_name),
                       phone = COALESCE(:phone, phone),
                       address = COALESCE(:address, address)`;
        const params = { userId, firstName, lastName, phone, address };
        
        // Only admin can update is_active
        if (user.role === 'admin' && isActive !== undefined) {
            sql += ', is_active = :isActive';
            params.isActive = isActive ? 1 : 0;
        }
        
        sql += ', updated_at = CURRENT_TIMESTAMP WHERE user_id = :userId';
        
        const result = await db.executeQuery(sql, params);
        
        if (result.rowsAffected === 0) {
            return callback(404, { error: 'User not found' });
        }
        
        callback(200, { message: 'User updated successfully' });
    } catch (error) {
        console.error('Update user error:', error);
        callback(401, { error: error.message });
    }
}

async function deleteUser(data, callback) {
    try {
        const user = await auth.requireAdmin(data);
        
        const userId = data.path.split('/')[1];
        
        // Prevent self-deletion
        if (userId === user.userId) {
            return callback(400, { error: 'Cannot delete your own account' });
        }
        
        const result = await db.executeQuery(
            'UPDATE users SET is_active = 0 WHERE user_id = :userId',
            { userId }
        );
        
        if (result.rowsAffected === 0) {
            return callback(404, { error: 'User not found' });
        }
        
        callback(200, { message: 'User deactivated successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        callback(401, { error: error.message });
    }
}

module.exports = {
    getUsers,
    getUser,
    updateUser,
    deleteUser
};