// const { v4: uuidv4 } = require('uuid');
// const db = require('../config/database');
// const auth = require('../middleware/auth');

// async function getMessages(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const { userId, role } = data.user;
//         const { orderId, conversationWith } = data.query;
        
//         let sql = `SELECT m.*, 
//                           uf.username as from_username, uf.role as from_role,
//                           ut.username as to_username, ut.role as to_role
//                    FROM messages m
//                    JOIN users uf ON m.from_user_id = uf.user_id
//                    JOIN users ut ON m.to_user_id = ut.user_id
//                    WHERE 1=1`;
//         const params = {};
        
//         // Role-based message access
//         if (role === 'customer' || role === 'seller') {
//             // Customers and sellers can only see messages they sent or received
//             sql += ' AND (m.from_user_id = :userId OR m.to_user_id = :userId)';
//             params.userId = userId;
            
//             // All messages must involve a service role user
//             sql += ` AND ((uf.role = 'service' AND ut.role = :role) OR 
//                          (ut.role = 'service' AND uf.role = :role))`;
//             params.role = role;
//         } else if (role === 'service') {
//             // Service can see all messages but only those involving service role
//             sql += ' AND (uf.role = "service" OR ut.role = "service")';
//         }
        
//         if (orderId) {
//             sql += ' AND m.order_id = :orderId';
//             params.orderId = orderId;
//         }
        
//         if (conversationWith) {
//             sql += ' AND (m.from_user_id = :conversationWith OR m.to_user_id = :conversationWith)';
//             params.conversationWith = conversationWith;
//         }
        
//         sql += ' ORDER BY m.created_at ASC';
        
//         const result = await db.executeQuery(sql, params);
        
//         callback(200, { 
//             messages: result.rows,
//             count: result.rows.length
//         });
//     } catch (error) {
//         console.error('Get messages error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function createMessage(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const { toUserId, subject, messageBody, orderId } = data.payload;
//         const { userId, role } = data.user;
        
//         if (!toUserId || !messageBody) {
//             return callback(400, { error: 'Recipient and message body are required' });
//         }
        
//         // Verify recipient exists
//         const recipientCheck = await db.executeQuery(
//             'SELECT user_id, role FROM users WHERE user_id = :toUserId AND is_active = 1',
//             { toUserId }
//         );
        
//         if (recipientCheck.rows.length === 0) {
//             return callback(400, { error: 'Recipient not found' });
//         }
        
//         const recipientRole = recipientCheck.rows[0].ROLE;
        
//         // Enforce communication rules
//         if (role === 'customer' || role === 'seller') {
//             // Customers and sellers can only message service role
//             if (recipientRole !== 'service') {
//                 return callback(403, { error: 'You can only message service representatives' });
//             }
//         } else if (role === 'service') {
//             // Service can message anyone except other service (unless admin)
//             if (recipientRole === 'service' && data.user.role !== 'admin') {
//                 return callback(403, { error: 'Service cannot message other service representatives' });
//             }
//         }
        
//         // Verify order access if orderId is provided
//         if (orderId) {
//             const orderCheck = await db.executeQuery(
//                 'SELECT order_id FROM orders WHERE order_id = :orderId',
//                 { orderId }
//             );
            
//             if (orderCheck.rows.length === 0) {
//                 return callback(400, { error: 'Order not found' });
//             }
            
//             // For customers/sellers, verify they have access to this order
//             if (role === 'customer') {
//                 const customerOrderCheck = await db.executeQuery(
//                     'SELECT order_id FROM orders WHERE order_id = :orderId AND customer_id = :userId',
//                     { orderId, userId }
//                 );
                
//                 if (customerOrderCheck.rows.length === 0) {
//                     return callback(403, { error: 'Not authorized to message about this order' });
//                 }
//             } else if (role === 'seller') {
//                 const sellerOrderCheck = await db.executeQuery(
//                     'SELECT order_id FROM orders WHERE order_id = :orderId AND assigned_seller_id = :userId',
//                     { orderId, userId }
//                 );
                
//                 if (sellerOrderCheck.rows.length === 0) {
//                     return callback(403, { error: 'Not authorized to message about this order' });
//                 }
//             }
//         }
        
//         const messageId = uuidv4();
        
//         await db.executeQuery(
//             `INSERT INTO messages (message_id, from_user_id, to_user_id, subject, message_body, order_id) 
//              VALUES (:messageId, :fromUserId, :toUserId, :subject, :messageBody, :orderId)`,
//             {
//                 messageId,
//                 fromUserId: userId,
//                 toUserId,
//                 subject: subject || null,
//                 messageBody,
//                 orderId: orderId || null
//             }
//         );
        
//         callback(201, { 
//             message: 'Message sent successfully',
//             messageId
//         });
//     } catch (error) {
//         console.error('Create message error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function markAsRead(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const messageId = data.path.split('/')[1];
//         const { userId } = data.user;
        
//         const result = await db.executeQuery(
//             'UPDATE messages SET is_read = 1 WHERE message_id = :messageId AND to_user_id = :userId',
//             { messageId, userId }
//         );
        
//         if (result.rowsAffected === 0) {
//             return callback(404, { error: 'Message not found or not authorized' });
//         }
        
//         callback(200, { message: 'Message marked as read' });
//     } catch (error) {
//         console.error('Mark message as read error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// module.exports = {
//     getMessages,
//     createMessage,
//     markAsRead
// };


const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const auth = require('../middleware/auth');

async function getMessages(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const { orderId, conversationWith } = data.query;
        
        let sql = `SELECT m.*, 
                          uf.username as from_username, uf.role as from_role,
                          ut.username as to_username, ut.role as to_role
                   FROM messages m
                   JOIN users uf ON m.from_user_id = uf.user_id
                   JOIN users ut ON m.to_user_id = ut.user_id
                   WHERE 1=1`;
        const params = {};
        
        // Role-based message access
        if (user.role === 'customer' || user.role === 'seller') {
            // Customers and sellers can only see messages they sent or received
            sql += ' AND (m.from_user_id = :userId OR m.to_user_id = :userId)';
            params.userId = user.userId;
            
            // All messages must involve a service role user
            sql += ` AND ((uf.role = 'service' AND ut.role = :role) OR 
                         (ut.role = 'service' AND uf.role = :role))`;
            params.role = user.role;
        } else if (user.role === 'service') {
            // Service can see all messages but only those involving service role
            sql += ' AND (uf.role = \'service\' OR ut.role = \'service\')';
        }
        
        if (orderId) {
            sql += ' AND m.order_id = :orderId';
            params.orderId = orderId;
        }
        
        if (conversationWith) {
            sql += ' AND (m.from_user_id = :conversationWith OR m.to_user_id = :conversationWith)';
            params.conversationWith = conversationWith;
        }
        
        sql += ' ORDER BY m.created_at ASC';
        
        const result = await db.executeQuery(sql, params);
        
        callback(200, { 
            messages: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Get messages error:', error);
        callback(401, { error: error.message });
    }
}

async function createMessage(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const { toUserId, subject, messageBody, orderId } = data.payload;
        
        if (!toUserId || !messageBody) {
            return callback(400, { error: 'Recipient and message body are required' });
        }
        
        // Verify recipient exists
        const recipientCheck = await db.executeQuery(
            'SELECT user_id, role FROM users WHERE user_id = :toUserId AND is_active = 1',
            { toUserId }
        );
        
        if (recipientCheck.rows.length === 0) {
            return callback(400, { error: 'Recipient not found' });
        }
        
        const recipientRole = recipientCheck.rows[0].ROLE;
        
        // Enforce communication rules
        if (user.role === 'customer' || user.role === 'seller') {
            // Customers and sellers can only message service role
            if (recipientRole !== 'service') {
                return callback(403, { error: 'You can only message service representatives' });
            }
        } else if (user.role === 'service') {
            // Service can message anyone except other service (unless admin)
            if (recipientRole === 'service' && user.role !== 'admin') {
                return callback(403, { error: 'Service cannot message other service representatives' });
            }
        }
        
        // Verify order access if orderId is provided
        if (orderId) {
            const orderCheck = await db.executeQuery(
                'SELECT order_id FROM orders WHERE order_id = :orderId',
                { orderId }
            );
            
            if (orderCheck.rows.length === 0) {
                return callback(400, { error: 'Order not found' });
            }
            
            // For customers/sellers, verify they have access to this order
            if (user.role === 'customer') {
                const customerOrderCheck = await db.executeQuery(
                    'SELECT order_id FROM orders WHERE order_id = :orderId AND customer_id = :userId',
                    { orderId, userId: user.userId }
                );
                
                if (customerOrderCheck.rows.length === 0) {
                    return callback(403, { error: 'Not authorized to message about this order' });
                }
            } else if (user.role === 'seller') {
                const sellerOrderCheck = await db.executeQuery(
                    'SELECT order_id FROM orders WHERE order_id = :orderId AND assigned_seller_id = :userId',
                    { orderId, userId: user.userId }
                );
                
                if (sellerOrderCheck.rows.length === 0) {
                    return callback(403, { error: 'Not authorized to message about this order' });
                }
            }
        }
        
        const messageId = uuidv4();
        
        await db.executeQuery(
            `INSERT INTO messages (message_id, from_user_id, to_user_id, subject, message_body, order_id) 
             VALUES (:messageId, :fromUserId, :toUserId, :subject, :messageBody, :orderId)`,
            {
                messageId,
                fromUserId: user.userId,
                toUserId,
                subject: subject || null,
                messageBody,
                orderId: orderId || null
            }
        );
        
        callback(201, { 
            message: 'Message sent successfully',
            messageId
        });
    } catch (error) {
        console.error('Create message error:', error);
        callback(401, { error: error.message });
    }
}

async function markAsRead(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const messageId = data.path.split('/')[1];
        
        const result = await db.executeQuery(
            'UPDATE messages SET is_read = 1 WHERE message_id = :messageId AND to_user_id = :userId',
            { messageId, userId: user.userId }
        );
        
        if (result.rowsAffected === 0) {
            return callback(404, { error: 'Message not found or not authorized' });
        }
        
        callback(200, { message: 'Message marked as read' });
    } catch (error) {
        console.error('Mark message as read error:', error);
        callback(401, { error: error.message });
    }
}

module.exports = {
    getMessages,
    createMessage,
    markAsRead
};