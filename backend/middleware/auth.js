// const jwt = require('jsonwebtoken');
// const db = require('../config/database');

// const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// function generateToken(user) {
//     const payload = {
//         userId: user.USER_ID,
//         username: user.USERNAME,
//         role: user.ROLE,
//         email: user.EMAIL
//     };
    
//     return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
// }

// function verifyToken(token) {
//     try {
//         return jwt.verify(token, JWT_SECRET);
//     } catch (error) {
//         throw new Error('Invalid token');
//     }
// }

// async function authenticate(req) {
//     const authHeader = req.headers.authorization;
    
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//         throw new Error('No token provided');
//     }
    
//     const token = authHeader.split(' ')[1];
//     const decoded = verifyToken(token);
    
//     // Verify user still exists and is active
//     const result = await db.executeQuery(
//         'SELECT user_id, username, email, role, is_active FROM users WHERE user_id = :userId AND is_active = 1',
//         { userId: decoded.userId }
//     );
    
//     if (result.rows.length === 0) {
//         throw new Error('User not found or inactive');
//     }
    
//     return { ...decoded, user: result.rows[0] };
// }

// function requireRole(allowedRoles) {
//     return async (req, callback) => {
//         try {
//             const user = await authenticate(req);
            
//             if (!allowedRoles.includes(user.role)) {
//                 return callback(403, { error: 'Insufficient permissions' });
//             }
            
//             req.user = user;
//             return null; // Continue to handler
//         } catch (error) {
//             return callback(401, { error: error.message });
//         }
//     };
// }

// // Role-specific middleware functions
// const requireAdmin = requireRole(['admin']);
// const requireSeller = requireRole(['seller', 'admin']);
// const requireCustomer = requireRole(['customer', 'admin']);
// const requireService = requireRole(['service', 'admin']);
// const requireAuth = requireRole(['admin', 'seller', 'customer', 'service']);

// module.exports = {
//     generateToken,
//     verifyToken,
//     authenticate,
//     requireRole,
//     requireAdmin,
//     requireSeller,
//     requireCustomer,
//     requireService,
//     requireAuth
// };


const jwt = require('jsonwebtoken');
const db = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

function generateToken(user) {
    const payload = {
        userId: user.USER_ID,
        username: user.USERNAME,
        role: user.ROLE,
        email: user.EMAIL
    };
    
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid token');
    }
}

async function authenticate(token) {
    if (!token) {
        throw new Error('No token provided');
    }
    
    const decoded = verifyToken(token);
    
    // Verify user still exists and is active
    const result = await db.executeQuery(
        'SELECT user_id, username, email, role, is_active FROM users WHERE user_id = :userId AND is_active = 1',
        { userId: decoded.userId }
    );
    
    if (result.rows.length === 0) {
        throw new Error('User not found or inactive');
    }
    
    return { ...decoded, user: result.rows[0] };
}

function requireRole(allowedRoles) {
    return async (req) => {
        try {
            const authHeader = req.headers.authorization;
            
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                throw new Error('No token provided');
            }
            
            const token = authHeader.split(' ')[1];
            const user = await authenticate(token);
            
            if (!allowedRoles.includes(user.role)) {
                throw new Error('Insufficient permissions');
            }
            
            return user;
        } catch (error) {
            throw error;
        }
    };
}

// Role-specific middleware functions
const requireAdmin = requireRole(['admin']);
const requireSeller = requireRole(['seller', 'admin']);
const requireCustomer = requireRole(['customer', 'admin']);
const requireService = requireRole(['service', 'admin']);
const requireAuth = requireRole(['admin', 'seller', 'customer', 'service']);

module.exports = {
    generateToken,
    verifyToken,
    authenticate,
    requireRole,
    requireAdmin,
    requireSeller,
    requireCustomer,
    requireService,
    requireAuth
};