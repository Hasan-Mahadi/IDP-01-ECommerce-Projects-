// const { v4: uuidv4 } = require('uuid');
// const db = require('../config/database');
// const auth = require('../middleware/auth');

// async function getProducts(data, callback) {
//     try {
//         const { category, sellerId, search } = data.query;
        
//         let sql = `SELECT p.*, u.username as seller_name 
//                    FROM products p 
//                    JOIN users u ON p.seller_id = u.user_id 
//                    WHERE p.is_active = 1`;
//         const params = {};
        
//         if (category) {
//             sql += ' AND p.category = :category';
//             params.category = category;
//         }
        
//         if (sellerId) {
//             sql += ' AND p.seller_id = :sellerId';
//             params.sellerId = sellerId;
//         }
        
//         if (search) {
//             sql += ' AND (p.name LIKE :search OR p.description LIKE :search)';
//             params.search = `%${search}%`;
//         }
        
//         sql += ' ORDER BY p.created_at DESC';
        
//         const result = await db.executeQuery(sql, params);
        
//         callback(200, {
//             products: result.rows,
//             count: result.rows.length
//         });
//     } catch (error) {
//         console.error('Get products error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function getProduct(data, callback) {
//     try {
//         const productId = data.path.split('/')[1];
        
//         const result = await db.executeQuery(
//             `SELECT p.*, u.username as seller_name, u.first_name, u.last_name 
//              FROM products p 
//              JOIN users u ON p.seller_id = u.user_id 
//              WHERE p.product_id = :productId AND p.is_active = 1`,
//             { productId }
//         );
        
//         if (result.rows.length === 0) {
//             return callback(404, { error: 'Product not found' });
//         }
        
//         callback(200, { product: result.rows[0] });
//     } catch (error) {
//         console.error('Get product error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function createProduct(data, callback) {
//     try {
//         const authError = await auth.requireSeller(data, callback);
//         if (authError) return;
        
//         const { name, description, price, stockQuantity, category, imageUrl } = data.payload;
        
//         if (!name || !price || stockQuantity === undefined) {
//             return callback(400, { error: 'Name, price, and stock quantity are required' });
//         }
        
//         const productId = uuidv4();
        
//         await db.executeQuery(
//             `INSERT INTO products (product_id, seller_id, name, description, price, stock_quantity, category, image_url) 
//              VALUES (:productId, :sellerId, :name, :description, :price, :stockQuantity, :category, :imageUrl)`,
//             {
//                 productId,
//                 sellerId: data.user.userId,
//                 name,
//                 description: description || null,
//                 price,
//                 stockQuantity,
//                 category: category || null,
//                 imageUrl: imageUrl || null
//             }
//         );
        
//         callback(201, { 
//             message: 'Product created successfully',
//             productId 
//         });
//     } catch (error) {
//         console.error('Create product error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function updateProduct(data, callback) {
//     try {
//         const authError = await auth.requireSeller(data, callback);
//         if (authError) return;
        
//         const productId = data.path.split('/')[1];
//         const { name, description, price, stockQuantity, category, imageUrl } = data.payload;
        
//         // Verify product ownership (unless admin)
//         if (data.user.role !== 'admin') {
//             const productCheck = await db.executeQuery(
//                 'SELECT seller_id FROM products WHERE product_id = :productId',
//                 { productId }
//             );
            
//             if (productCheck.rows.length === 0) {
//                 return callback(404, { error: 'Product not found' });
//             }
            
//             if (productCheck.rows[0].SELLER_ID !== data.user.userId) {
//                 return callback(403, { error: 'Not authorized to update this product' });
//             }
//         }
        
//         await db.executeQuery(
//             `UPDATE products 
//              SET name = COALESCE(:name, name),
//                  description = COALESCE(:description, description),
//                  price = COALESCE(:price, price),
//                  stock_quantity = COALESCE(:stockQuantity, stock_quantity),
//                  category = COALESCE(:category, category),
//                  image_url = COALESCE(:imageUrl, image_url),
//                  updated_at = CURRENT_TIMESTAMP
//              WHERE product_id = :productId`,
//             {
//                 productId,
//                 name: name || null,
//                 description: description || null,
//                 price: price || null,
//                 stockQuantity: stockQuantity || null,
//                 category: category || null,
//                 imageUrl: imageUrl || null
//             }
//         );
        
//         callback(200, { message: 'Product updated successfully' });
//     } catch (error) {
//         console.error('Update product error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// async function deleteProduct(data, callback) {
//     try {
//         const authError = await auth.requireSeller(data, callback);
//         if (authError) return;
        
//         const productId = data.path.split('/')[1];
        
//         // Verify product ownership (unless admin)
//         if (data.user.role !== 'admin') {
//             const productCheck = await db.executeQuery(
//                 'SELECT seller_id FROM products WHERE product_id = :productId',
//                 { productId }
//             );
            
//             if (productCheck.rows.length === 0) {
//                 return callback(404, { error: 'Product not found' });
//             }
            
//             if (productCheck.rows[0].SELLER_ID !== data.user.userId) {
//                 return callback(403, { error: 'Not authorized to delete this product' });
//             }
//         }
        
//         await db.executeQuery(
//             'UPDATE products SET is_active = 0 WHERE product_id = :productId',
//             { productId }
//         );
        
//         callback(200, { message: 'Product deleted successfully' });
//     } catch (error) {
//         console.error('Delete product error:', error);
//         callback(500, { error: 'Internal server error' });
//     }
// }

// module.exports = {
//     getProducts,
//     getProduct,
//     createProduct,
//     updateProduct,
//     deleteProduct
// };


const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const auth = require('../middleware/auth');

async function getProducts(data, callback) {
    try {
        const { category, sellerId, search } = data.query;
        
        let sql = `SELECT p.*, u.username as seller_name 
                   FROM products p 
                   JOIN users u ON p.seller_id = u.user_id 
                   WHERE p.is_active = 1`;
        const params = {};
        
        if (category) {
            sql += ' AND p.category = :category';
            params.category = category;
        }
        
        if (sellerId) {
            sql += ' AND p.seller_id = :sellerId';
            params.sellerId = sellerId;
        }
        
        if (search) {
            sql += ' AND (p.name LIKE :search OR p.description LIKE :search)';
            params.search = `%${search}%`;
        }
        
        sql += ' ORDER BY p.created_at DESC';
        
        const result = await db.executeQuery(sql, params);
        
        callback(200, {
            products: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Get products error:', error);
        callback(500, { error: 'Internal server error' });
    }
}

async function getProduct(data, callback) {
    try {
        const productId = data.path.split('/')[1];
        
        const result = await db.executeQuery(
            `SELECT p.*, u.username as seller_name, u.first_name, u.last_name 
             FROM products p 
             JOIN users u ON p.seller_id = u.user_id 
             WHERE p.product_id = :productId AND p.is_active = 1`,
            { productId }
        );
        
        if (result.rows.length === 0) {
            return callback(404, { error: 'Product not found' });
        }
        
        callback(200, { product: result.rows[0] });
    } catch (error) {
        console.error('Get product error:', error);
        callback(500, { error: 'Internal server error' });
    }
}

async function createProduct(data, callback) {
    try {
        const user = await auth.requireSeller(data);
        
        const { name, description, price, stockQuantity, category, imageUrl } = data.payload;
        
        if (!name || !price || stockQuantity === undefined) {
            return callback(400, { error: 'Name, price, and stock quantity are required' });
        }
        
        const productId = uuidv4();
        
        await db.executeQuery(
            `INSERT INTO products (product_id, seller_id, name, description, price, stock_quantity, category, image_url) 
             VALUES (:productId, :sellerId, :name, :description, :price, :stockQuantity, :category, :imageUrl)`,
            {
                productId,
                sellerId: user.userId,
                name,
                description: description || null,
                price,
                stockQuantity,
                category: category || null,
                imageUrl: imageUrl || null
            }
        );
        
        callback(201, { 
            message: 'Product created successfully',
            productId 
        });
    } catch (error) {
        console.error('Create product error:', error);
        callback(401, { error: error.message });
    }
}

async function updateProduct(data, callback) {
    try {
        const user = await auth.requireSeller(data);
        
        const productId = data.path.split('/')[1];
        const { name, description, price, stockQuantity, category, imageUrl } = data.payload;
        
        // Verify product ownership (unless admin)
        if (user.role !== 'admin') {
            const productCheck = await db.executeQuery(
                'SELECT seller_id FROM products WHERE product_id = :productId',
                { productId }
            );
            
            if (productCheck.rows.length === 0) {
                return callback(404, { error: 'Product not found' });
            }
            
            if (productCheck.rows[0].SELLER_ID !== user.userId) {
                return callback(403, { error: 'Not authorized to update this product' });
            }
        }
        
        await db.executeQuery(
            `UPDATE products 
             SET name = COALESCE(:name, name),
                 description = COALESCE(:description, description),
                 price = COALESCE(:price, price),
                 stock_quantity = COALESCE(:stockQuantity, stock_quantity),
                 category = COALESCE(:category, category),
                 image_url = COALESCE(:imageUrl, image_url),
                 updated_at = CURRENT_TIMESTAMP
             WHERE product_id = :productId`,
            {
                productId,
                name: name || null,
                description: description || null,
                price: price || null,
                stockQuantity: stockQuantity || null,
                category: category || null,
                imageUrl: imageUrl || null
            }
        );
        
        callback(200, { message: 'Product updated successfully' });
    } catch (error) {
        console.error('Update product error:', error);
        callback(401, { error: error.message });
    }
}

async function deleteProduct(data, callback) {
    try {
        const user = await auth.requireSeller(data);
        
        const productId = data.path.split('/')[1];
        
        // Verify product ownership (unless admin)
        if (user.role !== 'admin') {
            const productCheck = await db.executeQuery(
                'SELECT seller_id FROM products WHERE product_id = :productId',
                { productId }
            );
            
            if (productCheck.rows.length === 0) {
                return callback(404, { error: 'Product not found' });
            }
            
            if (productCheck.rows[0].SELLER_ID !== user.userId) {
                return callback(403, { error: 'Not authorized to delete this product' });
            }
        }
        
        await db.executeQuery(
            'UPDATE products SET is_active = 0 WHERE product_id = :productId',
            { productId }
        );
        
        callback(200, { message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        callback(401, { error: error.message });
    }
}

module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
};