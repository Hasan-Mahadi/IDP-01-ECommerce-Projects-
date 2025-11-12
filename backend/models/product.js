const db = require('../config/database');

class Product {
    static async create(productData) {
        const { productId, sellerId, name, description, price, stockQuantity, category, imageUrl } = productData;
        
        const result = await db.executeQuery(
            `INSERT INTO products (product_id, seller_id, name, description, price, stock_quantity, category, image_url) 
             VALUES (:productId, :sellerId, :name, :description, :price, :stockQuantity, :category, :imageUrl)`,
            {
                productId,
                sellerId,
                name,
                description: description || null,
                price,
                stockQuantity,
                category: category || null,
                imageUrl: imageUrl || null
            }
        );
        
        return result;
    }

    static async findById(productId) {
        const result = await db.executeQuery(
            `SELECT p.*, u.username as seller_name, u.first_name, u.last_name 
             FROM products p 
             JOIN users u ON p.seller_id = u.user_id 
             WHERE p.product_id = :productId AND p.is_active = 1`,
            { productId }
        );
        
        return result.rows[0] || null;
    }

    static async findAll(filter = {}) {
        let sql = `SELECT p.*, u.username as seller_name 
                   FROM products p 
                   JOIN users u ON p.seller_id = u.user_id 
                   WHERE p.is_active = 1`;
        const params = {};
        
        if (filter.category) {
            sql += ' AND p.category = :category';
            params.category = filter.category;
        }
        
        if (filter.sellerId) {
            sql += ' AND p.seller_id = :sellerId';
            params.sellerId = filter.sellerId;
        }
        
        if (filter.search) {
            sql += ' AND (p.name LIKE :search OR p.description LIKE :search)';
            params.search = `%${filter.search}%`;
        }
        
        sql += ' ORDER BY p.created_at DESC';
        
        const result = await db.executeQuery(sql, params);
        return result.rows;
    }

    static async findBySeller(sellerId) {
        const result = await db.executeQuery(
            `SELECT p.*, u.username as seller_name 
             FROM products p 
             JOIN users u ON p.seller_id = u.user_id 
             WHERE p.seller_id = :sellerId AND p.is_active = 1 
             ORDER BY p.created_at DESC`,
            { sellerId }
        );
        
        return result.rows;
    }

    static async update(productId, updateData) {
        const { name, description, price, stockQuantity, category, imageUrl } = updateData;
        
        const result = await db.executeQuery(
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
        
        return result;
    }

    static async delete(productId) {
        const result = await db.executeQuery(
            'UPDATE products SET is_active = 0 WHERE product_id = :productId',
            { productId }
        );
        
        return result;
    }

    static async updateStock(productId, quantityChange) {
        const result = await db.executeQuery(
            'UPDATE products SET stock_quantity = stock_quantity + :quantityChange WHERE product_id = :productId',
            { productId, quantityChange }
        );
        
        return result;
    }

    static async getCategories() {
        const result = await db.executeQuery(
            'SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND is_active = 1 ORDER BY category'
        );
        
        return result.rows.map(row => row.CATEGORY);
    }
}

module.exports = Product;