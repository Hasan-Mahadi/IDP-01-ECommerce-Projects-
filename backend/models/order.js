const db = require('../config/database');

class Order {
    static async create(orderData) {
        const { orderId, customerId, totalAmount, shippingAddress } = orderData;
        
        const result = await db.executeQuery(
            `INSERT INTO orders (order_id, customer_id, total_amount, shipping_address) 
             VALUES (:orderId, :customerId, :totalAmount, :shippingAddress)`,
            {
                orderId,
                customerId,
                totalAmount,
                shippingAddress
            }
        );
        
        return result;
    }

    static async findById(orderId) {
        const result = await db.executeQuery(
            `SELECT o.*, c.username as customer_name, c.email as customer_email,
                    s.username as seller_name, a.username as approved_by_name
             FROM orders o
             JOIN users c ON o.customer_id = c.user_id
             LEFT JOIN users s ON o.assigned_seller_id = s.user_id
             LEFT JOIN users a ON o.approved_by = a.user_id
             WHERE o.order_id = :orderId`,
            { orderId }
        );
        
        return result.rows[0] || null;
    }

    static async findAll(filter = {}) {
        let sql = `SELECT o.*, c.username as customer_name, c.email as customer_email,
                          s.username as seller_name, a.username as approved_by_name
                   FROM orders o
                   JOIN users c ON o.customer_id = c.user_id
                   LEFT JOIN users s ON o.assigned_seller_id = s.user_id
                   LEFT JOIN users a ON o.approved_by = a.user_id
                   WHERE 1=1`;
        const params = {};
        
        if (filter.customerId) {
            sql += ' AND o.customer_id = :customerId';
            params.customerId = filter.customerId;
        }
        
        if (filter.sellerId) {
            sql += ' AND o.assigned_seller_id = :sellerId';
            params.sellerId = filter.sellerId;
        }
        
        if (filter.status) {
            sql += ' AND o.status = :status';
            params.status = filter.status;
        }
        
        sql += ' ORDER BY o.order_date DESC';
        
        const result = await db.executeQuery(sql, params);
        return result.rows;
    }

    static async findByCustomer(customerId) {
        const result = await db.executeQuery(
            `SELECT o.*, c.username as customer_name, c.email as customer_email,
                    s.username as seller_name, a.username as approved_by_name
             FROM orders o
             JOIN users c ON o.customer_id = c.user_id
             LEFT JOIN users s ON o.assigned_seller_id = s.user_id
             LEFT JOIN users a ON o.approved_by = a.user_id
             WHERE o.customer_id = :customerId
             ORDER BY o.order_date DESC`,
            { customerId }
        );
        
        return result.rows;
    }

    static async findBySeller(sellerId) {
        const result = await db.executeQuery(
            `SELECT o.*, c.username as customer_name, c.email as customer_email,
                    s.username as seller_name, a.username as approved_by_name
             FROM orders o
             JOIN users c ON o.customer_id = c.user_id
             LEFT JOIN users s ON o.assigned_seller_id = s.user_id
             LEFT JOIN users a ON o.approved_by = a.user_id
             WHERE o.assigned_seller_id = :sellerId
             ORDER BY o.order_date DESC`,
            { sellerId }
        );
        
        return result.rows;
    }

    static async updateStatus(orderId, status, approvedBy = null) {
        let sql = 'UPDATE orders SET status = :status';
        const params = { orderId, status };
        
        if (status === 'approved' && approvedBy) {
            sql += ', approved_by = :approvedBy, approved_at = CURRENT_TIMESTAMP';
            params.approvedBy = approvedBy;
        } else if (status === 'assigned') {
            sql += ', assigned_at = CURRENT_TIMESTAMP';
        } else if (status === 'delivered') {
            sql += ', delivered_at = CURRENT_TIMESTAMP';
        }
        
        sql += ' WHERE order_id = :orderId';
        
        const result = await db.executeQuery(sql, params);
        return result;
    }

    static async assignSeller(orderId, sellerId) {
        const result = await db.executeQuery(
            'UPDATE orders SET assigned_seller_id = :sellerId, assigned_at = CURRENT_TIMESTAMP, status = \'assigned\' WHERE order_id = :orderId',
            { sellerId, orderId }
        );
        
        return result;
    }

    static async getOrderItems(orderId) {
        const result = await db.executeQuery(
            `SELECT oi.*, p.name as product_name, p.image_url, p.seller_id
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.product_id 
             WHERE oi.order_id = :orderId`,
            { orderId }
        );
        
        return result.rows;
    }

    static async getOrderStats() {
        const result = await db.executeQuery(`
            SELECT 
                COUNT(*) as total_orders,
                SUM(total_amount) as total_revenue,
                AVG(total_amount) as average_order_value,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
                COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders
            FROM orders
        `);
        
        return result.rows[0];
    }
}

module.exports = Order;