const db = require('../config/database');

class Message {
    static async create(messageData) {
        const { messageId, fromUserId, toUserId, subject, messageBody, orderId } = messageData;
        
        const result = await db.executeQuery(
            `INSERT INTO messages (message_id, from_user_id, to_user_id, subject, message_body, order_id) 
             VALUES (:messageId, :fromUserId, :toUserId, :subject, :messageBody, :orderId)`,
            {
                messageId,
                fromUserId,
                toUserId,
                subject: subject || null,
                messageBody,
                orderId: orderId || null
            }
        );
        
        return result;
    }

    static async findById(messageId) {
        const result = await db.executeQuery(
            `SELECT m.*, 
                    uf.username as from_username, uf.role as from_role,
                    ut.username as to_username, ut.role as to_role
             FROM messages m
             JOIN users uf ON m.from_user_id = uf.user_id
             JOIN users ut ON m.to_user_id = ut.user_id
             WHERE m.message_id = :messageId`,
            { messageId }
        );
        
        return result.rows[0] || null;
    }

    static async findAll(filter = {}) {
        let sql = `SELECT m.*, 
                          uf.username as from_username, uf.role as from_role,
                          ut.username as to_username, ut.role as to_role
                   FROM messages m
                   JOIN users uf ON m.from_user_id = uf.user_id
                   JOIN users ut ON m.to_user_id = ut.user_id
                   WHERE 1=1`;
        const params = {};
        
        if (filter.userId) {
            sql += ' AND (m.from_user_id = :userId OR m.to_user_id = :userId)';
            params.userId = filter.userId;
        }
        
        if (filter.orderId) {
            sql += ' AND m.order_id = :orderId';
            params.orderId = filter.orderId;
        }
        
        if (filter.conversationWith) {
            sql += ' AND (m.from_user_id = :conversationWith OR m.to_user_id = :conversationWith)';
            params.conversationWith = filter.conversationWith;
        }
        
        if (filter.role) {
            sql += ' AND (uf.role = :role OR ut.role = :role)';
            params.role = filter.role;
        }
        
        sql += ' ORDER BY m.created_at ASC';
        
        const result = await db.executeQuery(sql, params);
        return result.rows;
    }

    static async findByUser(userId, filter = {}) {
        let sql = `SELECT m.*, 
                          uf.username as from_username, uf.role as from_role,
                          ut.username as to_username, ut.role as to_role
                   FROM messages m
                   JOIN users uf ON m.from_user_id = uf.user_id
                   JOIN users ut ON m.to_user_id = ut.user_id
                   WHERE (m.from_user_id = :userId OR m.to_user_id = :userId)`;
        const params = { userId };
        
        if (filter.orderId) {
            sql += ' AND m.order_id = :orderId';
            params.orderId = filter.orderId;
        }
        
        if (filter.conversationWith) {
            sql += ' AND (m.from_user_id = :conversationWith OR m.to_user_id = :conversationWith)';
            params.conversationWith = filter.conversationWith;
        }
        
        sql += ' ORDER BY m.created_at ASC';
        
        const result = await db.executeQuery(sql, params);
        return result.rows;
    }

    static async markAsRead(messageId, userId) {
        const result = await db.executeQuery(
            'UPDATE messages SET is_read = 1 WHERE message_id = :messageId AND to_user_id = :userId',
            { messageId, userId }
        );
        
        return result;
    }

    static async getUnreadCount(userId) {
        const result = await db.executeQuery(
            'SELECT COUNT(*) as unread_count FROM messages WHERE to_user_id = :userId AND is_read = 0',
            { userId }
        );
        
        return result.rows[0].UNREAD_COUNT;
    }

    static async getConversations(userId) {
        const result = await db.executeQuery(
            `SELECT DISTINCT 
                CASE 
                    WHEN from_user_id = :userId THEN to_user_id 
                    ELSE from_user_id 
                END as other_user_id,
                u.username as other_username,
                u.role as other_role,
                MAX(m.created_at) as last_message_time
             FROM messages m
             JOIN users u ON (CASE WHEN m.from_user_id = :userId THEN m.to_user_id ELSE m.from_user_id END) = u.user_id
             WHERE :userId IN (m.from_user_id, m.to_user_id)
             GROUP BY 
                 CASE 
                     WHEN from_user_id = :userId THEN to_user_id 
                     ELSE from_user_id 
                 END, u.username, u.role
             ORDER BY last_message_time DESC`,
            { userId }
        );
        
        return result.rows;
    }
}

module.exports = Message;