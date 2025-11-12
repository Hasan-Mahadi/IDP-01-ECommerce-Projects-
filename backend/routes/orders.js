// const { v4: uuidv4 } = require('uuid');
// const db = require('../config/database');
// const auth = require('../middleware/auth');

// async function getOrders(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const { status, userId, role } = data.user;
//         const { customerId, sellerId, status: queryStatus } = data.query;
        
//         let sql = `SELECT o.*, c.username as customer_name, c.email as customer_email,
//                           s.username as seller_name, a.username as approved_by_name
//                    FROM orders o
//                    JOIN users c ON o.customer_id = c.user_id
//                    LEFT JOIN users s ON o.assigned_seller_id = s.user_id
//                    LEFT JOIN users a ON o.approved_by = a.user_id
//                    WHERE 1=1`;
//         const params = {};
        
//         // Role-based filtering
//         if (role === 'customer') {
//             sql += ' AND o.customer_id = :customerId';
//             params.customerId = userId;
//         } else if (role === 'seller') {
//             sql += ' AND o.assigned_seller_id = :sellerId';
//             params.sellerId = userId;
//         }
        
//         if (queryStatus) {
//             sql += ' AND o.status = :status';
//             params.status = queryStatus;
//         }
        
//         if (customerId && (role === 'admin' || role === 'service')) {
//             sql += ' AND o.customer_id = :customerId';
//             params.customerId = customerId;
//         }
        
//         sql += ' ORDER BY o.order_date DESC';
        
//         const result = await db.executeQuery(sql, params);
        
//         // Get order items for each order
//         const ordersWithItems = await Promise.all(
//             result.rows.map(async (order) => {
//                 const itemsResult = await db.executeQuery(
//                     `SELECT oi.*, p.name as product_name, p.image_url 
//                      FROM order_items oi 
//                      JOIN products p ON oi.product_id = p.product_id 
//                      WHERE oi.order_id = :orderId`,
//                     { orderId: order.ORDER_ID }
//                 );
                
//                 return {
//                     ...order,
//                     items: itemsResult.rows
//                 };
//             })
//         );
        
//         callback(200, { orders: ordersWithItems });
//     } catch (error) {
//         console.error('Get orders error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function getOrder(data, callback) {
//     try {
//         const authError = await auth.requireAuth(data, callback);
//         if (authError) return;
        
//         const orderId = data.path.split('/')[1];
//         const { userId, role } = data.user;
        
//         let sql = `SELECT o.*, c.username as customer_name, c.email as customer_email,
//                           s.username as seller_name, a.username as approved_by_name
//                    FROM orders o
//                    JOIN users c ON o.customer_id = c.user_id
//                    LEFT JOIN users s ON o.assigned_seller_id = s.user_id
//                    LEFT JOIN users a ON o.approved_by = a.user_id
//                    WHERE o.order_id = :orderId`;
//         const params = { orderId };
        
//         // Role-based access control
//         if (role === 'customer') {
//             sql += ' AND o.customer_id = :userId';
//             params.userId = userId;
//         } else if (role === 'seller') {
//             sql += ' AND o.assigned_seller_id = :userId';
//             params.userId = userId;
//         }
        
//         const result = await db.executeQuery(sql, params);
        
//         if (result.rows.length === 0) {
//             return callback(404, { error: 'Order not found' });
//         }
        
//         const order = result.rows[0];
        
//         // Get order items
//         const itemsResult = await db.executeQuery(
//             `SELECT oi.*, p.name as product_name, p.image_url, p.seller_id
//              FROM order_items oi 
//              JOIN products p ON oi.product_id = p.product_id 
//              WHERE oi.order_id = :orderId`,
//             { orderId }
//         );
        
//         order.items = itemsResult.rows;
        
//         callback(200, { order });
//     } catch (error) {
//         console.error('Get order error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function createOrder(data, callback) {
//     try {
//         const authError = await auth.requireCustomer(data, callback);
//         if (authError) return;
        
//         const { items, shippingAddress } = data.payload;
        
//         if (!items || !Array.isArray(items) || items.length === 0 || !shippingAddress) {
//             return callback(400, { error: 'Items and shipping address are required' });
//         }
        
//         // Validate items and calculate total
//         let totalAmount = 0;
//         const orderId = uuidv4();
        
//         // Start transaction
//         const connection = await db.pool.getConnection();
//         await connection.execute('BEGIN');
        
//         try {
//             // Verify product availability and prices
//             for (const item of items) {
//                 const productResult = await connection.execute(
//                     'SELECT price, stock_quantity FROM products WHERE product_id = :productId AND is_active = 1',
//                     { productId: item.productId },
//                     { outFormat: db.oracledb.OUT_FORMAT_OBJECT }
//                 );
                
//                 if (productResult.rows.length === 0) {
//                     throw new Error(`Product ${item.productId} not found`);
//                 }
                
//                 const product = productResult.rows[0];
                
//                 if (product.STOCK_QUANTITY < item.quantity) {
//                     throw new Error(`Insufficient stock for product ${item.productId}`);
//                 }
                
//                 totalAmount += product.PRICE * item.quantity;
                
//                 // Create order item
//                 const orderItemId = uuidv4();
//                 await connection.execute(
//                     'INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price) VALUES (:orderItemId, :orderId, :productId, :quantity, :unitPrice)',
//                     {
//                         orderItemId,
//                         orderId,
//                         productId: item.productId,
//                         quantity: item.quantity,
//                         unitPrice: product.PRICE
//                     }
//                 );
                
//                 // Update product stock
//                 await connection.execute(
//                     'UPDATE products SET stock_quantity = stock_quantity - :quantity WHERE product_id = :productId',
//                     {
//                         quantity: item.quantity,
//                         productId: item.productId
//                     }
//                 );
//             }
            
//             // Create order
//             await connection.execute(
//                 `INSERT INTO orders (order_id, customer_id, total_amount, shipping_address) 
//                  VALUES (:orderId, :customerId, :totalAmount, :shippingAddress)`,
//                 {
//                     orderId,
//                     customerId: data.user.userId,
//                     totalAmount,
//                     shippingAddress
//                 }
//             );
            
//             await connection.execute('COMMIT');
            
//             callback(201, { 
//                 message: 'Order created successfully',
//                 orderId,
//                 totalAmount
//             });
//         } catch (error) {
//             await connection.execute('ROLLBACK');
//             throw error;
//         } finally {
//             await connection.close();
//         }
//     } catch (error) {
//         console.error('Create order error:', error);
//         callback(500, { error: error.message || 'Internal server error' });
//     }
// }

// async function updateOrderStatus(data, callback) {
//     try {
//         const authError = await auth.requireService(data, callback);
//         if (authError) return;
        
//         const orderId = data.path.split('/')[1];
//         const { status } = data.payload;
        
//         const validStatuses = ['pending', 'approved', 'rejected', 'assigned', 'shipped', 'delivered', 'cancelled'];
//         if (!validStatuses.includes(status)) {
//             return callback(400, { error: 'Invalid status' });
//         }
        
//         let updateSql = 'UPDATE orders SET status = :status';
//         const params = { orderId, status };
        
//         if (status === 'approved') {
//             updateSql += ', approved_by = :approvedBy, approved_at = CURRENT_TIMESTAMP';
//             params.approvedBy = data.user.userId;
//         } else if (status === 'delivered') {
//             updateSql += ', delivered_at = CURRENT_TIMESTAMP';
//         }
        
//         updateSql += ' WHERE order_id = :orderId';
        
//         const result = await db.executeQuery(updateSql, params);
        
//         if (result.rowsAffected === 0) {
//             return callback(404, { error: 'Order not found' });
//         }
        
//         callback(200, { message: 'Order status updated successfully' });
//     } catch (error) {
//         console.error('Update order status error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function assignOrder(data, callback) {
//     try {
//         const authError = await auth.requireService(data, callback);
//         if (authError) return;
        
//         const orderId = data.path.split('/')[1];
//         const { sellerId } = data.payload;
        
//         if (!sellerId) {
//             return callback(400, { error: 'Seller ID is required' });
//         }
        
//         // Verify seller exists and is active
//         const sellerCheck = await db.executeQuery(
//             'SELECT user_id FROM users WHERE user_id = :sellerId AND role = "seller" AND is_active = 1',
//             { sellerId }
//         );
        
//         if (sellerCheck.rows.length === 0) {
//             return callback(400, { error: 'Invalid seller' });
//         }
        
//         const result = await db.executeQuery(
//             'UPDATE orders SET assigned_seller_id = :sellerId, assigned_at = CURRENT_TIMESTAMP, status = "assigned" WHERE order_id = :orderId',
//             { sellerId, orderId }
//         );
        
//         if (result.rowsAffected === 0) {
//             return callback(404, { error: 'Order not found' });
//         }
        
//         callback(200, { message: 'Order assigned to seller successfully' });
//     } catch (error) {
//         console.error('Assign order error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// module.exports = {
//     getOrders,
//     getOrder,
//     createOrder,
//     updateOrderStatus,
//     assignOrder
// };


const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const auth = require('../middleware/auth');

async function getOrders(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const { customerId, sellerId, status: queryStatus } = data.query;
        
        let sql = `SELECT o.*, c.username as customer_name, c.email as customer_email,
                          s.username as seller_name, a.username as approved_by_name
                   FROM orders o
                   JOIN users c ON o.customer_id = c.user_id
                   LEFT JOIN users s ON o.assigned_seller_id = s.user_id
                   LEFT JOIN users a ON o.approved_by = a.user_id
                   WHERE 1=1`;
        const params = {};
        
        // Role-based filtering
        if (user.role === 'customer') {
            sql += ' AND o.customer_id = :customerId';
            params.customerId = user.userId;
        } else if (user.role === 'seller') {
            sql += ' AND o.assigned_seller_id = :sellerId';
            params.sellerId = user.userId;
        }
        
        if (queryStatus) {
            sql += ' AND o.status = :status';
            params.status = queryStatus;
        }
        
        if (customerId && (user.role === 'admin' || user.role === 'service')) {
            sql += ' AND o.customer_id = :customerId';
            params.customerId = customerId;
        }
        
        sql += ' ORDER BY o.order_date DESC';
        
        const result = await db.executeQuery(sql, params);
        
        // Get order items for each order
        const ordersWithItems = await Promise.all(
            result.rows.map(async (order) => {
                const itemsResult = await db.executeQuery(
                    `SELECT oi.*, p.name as product_name, p.image_url 
                     FROM order_items oi 
                     JOIN products p ON oi.product_id = p.product_id 
                     WHERE oi.order_id = :orderId`,
                    { orderId: order.ORDER_ID }
                );
                
                return {
                    ...order,
                    items: itemsResult.rows
                };
            })
        );
        
        callback(200, { orders: ordersWithItems });
    } catch (error) {
        console.error('Get orders error:', error);
        callback(401, { error: error.message });
    }
}

async function getOrder(data, callback) {
    try {
        const user = await auth.requireAuth(data);
        
        const orderId = data.path.split('/')[1];
        
        let sql = `SELECT o.*, c.username as customer_name, c.email as customer_email,
                          s.username as seller_name, a.username as approved_by_name
                   FROM orders o
                   JOIN users c ON o.customer_id = c.user_id
                   LEFT JOIN users s ON o.assigned_seller_id = s.user_id
                   LEFT JOIN users a ON o.approved_by = a.user_id
                   WHERE o.order_id = :orderId`;
        const params = { orderId };
        
        // Role-based access control
        if (user.role === 'customer') {
            sql += ' AND o.customer_id = :userId';
            params.userId = user.userId;
        } else if (user.role === 'seller') {
            sql += ' AND o.assigned_seller_id = :userId';
            params.userId = user.userId;
        }
        
        const result = await db.executeQuery(sql, params);
        
        if (result.rows.length === 0) {
            return callback(404, { error: 'Order not found' });
        }
        
        const order = result.rows[0];
        
        // Get order items
        const itemsResult = await db.executeQuery(
            `SELECT oi.*, p.name as product_name, p.image_url, p.seller_id
             FROM order_items oi 
             JOIN products p ON oi.product_id = p.product_id 
             WHERE oi.order_id = :orderId`,
            { orderId }
        );
        
        order.items = itemsResult.rows;
        
        callback(200, { order });
    } catch (error) {
        console.error('Get order error:', error);
        callback(401, { error: error.message });
    }
}

async function createOrder(data, callback) {
    try {
        const user = await auth.requireCustomer(data);
        
        const { items, shippingAddress } = data.payload;
        
        if (!items || !Array.isArray(items) || items.length === 0 || !shippingAddress) {
            return callback(400, { error: 'Items and shipping address are required' });
        }
        
        // Validate items and calculate total
        let totalAmount = 0;
        const orderId = uuidv4();
        
        // Start transaction
        const connection = await db.pool.getConnection();
        await connection.execute('BEGIN');
        
        try {
            // Verify product availability and prices
            for (const item of items) {
                const productResult = await connection.execute(
                    'SELECT price, stock_quantity FROM products WHERE product_id = :productId AND is_active = 1',
                    { productId: item.productId },
                    { outFormat: db.oracledb.OUT_FORMAT_OBJECT }
                );
                
                if (productResult.rows.length === 0) {
                    throw new Error(`Product ${item.productId} not found`);
                }
                
                const product = productResult.rows[0];
                
                if (product.STOCK_QUANTITY < item.quantity) {
                    throw new Error(`Insufficient stock for product ${item.productId}`);
                }
                
                totalAmount += product.PRICE * item.quantity;
                
                // Create order item
                const orderItemId = uuidv4();
                await connection.execute(
                    'INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price) VALUES (:orderItemId, :orderId, :productId, :quantity, :unitPrice)',
                    {
                        orderItemId,
                        orderId,
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: product.PRICE
                    }
                );
                
                // Update product stock
                await connection.execute(
                    'UPDATE products SET stock_quantity = stock_quantity - :quantity WHERE product_id = :productId',
                    {
                        quantity: item.quantity,
                        productId: item.productId
                    }
                );
            }
            
            // Create order
            await connection.execute(
                `INSERT INTO orders (order_id, customer_id, total_amount, shipping_address) 
                 VALUES (:orderId, :customerId, :totalAmount, :shippingAddress)`,
                {
                    orderId,
                    customerId: user.userId,
                    totalAmount,
                    shippingAddress
                }
            );
            
            await connection.execute('COMMIT');
            
            callback(201, { 
                message: 'Order created successfully',
                orderId,
                totalAmount
            });
        } catch (error) {
            await connection.execute('ROLLBACK');
            throw error;
        } finally {
            await connection.close();
        }
    } catch (error) {
        console.error('Create order error:', error);
        callback(401, { error: error.message });
    }
}

async function updateOrderStatus(data, callback) {
    try {
        const user = await auth.requireService(data);
        
        const orderId = data.path.split('/')[1];
        const { status } = data.payload;
        
        const validStatuses = ['pending', 'approved', 'rejected', 'assigned', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return callback(400, { error: 'Invalid status' });
        }
        
        let updateSql = 'UPDATE orders SET status = :status';
        const params = { orderId, status };
        
        if (status === 'approved') {
            updateSql += ', approved_by = :approvedBy, approved_at = CURRENT_TIMESTAMP';
            params.approvedBy = user.userId;
        } else if (status === 'delivered') {
            updateSql += ', delivered_at = CURRENT_TIMESTAMP';
        }
        
        updateSql += ' WHERE order_id = :orderId';
        
        const result = await db.executeQuery(updateSql, params);
        
        if (result.rowsAffected === 0) {
            return callback(404, { error: 'Order not found' });
        }
        
        callback(200, { message: 'Order status updated successfully' });
    } catch (error) {
        console.error('Update order status error:', error);
        callback(401, { error: error.message });
    }
}

async function assignOrder(data, callback) {
    try {
        const user = await auth.requireService(data);
        
        const orderId = data.path.split('/')[1];
        const { sellerId } = data.payload;
        
        if (!sellerId) {
            return callback(400, { error: 'Seller ID is required' });
        }
        
        // Verify seller exists and is active
        const sellerCheck = await db.executeQuery(
            'SELECT user_id FROM users WHERE user_id = :sellerId AND role = \'seller\' AND is_active = 1',
            { sellerId }
        );
        
        if (sellerCheck.rows.length === 0) {
            return callback(400, { error: 'Invalid seller' });
        }
        
        const result = await db.executeQuery(
            'UPDATE orders SET assigned_seller_id = :sellerId, assigned_at = CURRENT_TIMESTAMP, status = \'assigned\' WHERE order_id = :orderId',
            { sellerId, orderId }
        );
        
        if (result.rowsAffected === 0) {
            return callback(404, { error: 'Order not found' });
        }
        
        callback(200, { message: 'Order assigned to seller successfully' });
    } catch (error) {
        console.error('Assign order error:', error);
        callback(401, { error: error.message });
    }
}

module.exports = {
    getOrders,
    getOrder,
    createOrder,
    updateOrderStatus,
    assignOrder
};