const db = require('../config/database');
const { hashPassword } = require('../config/database');

async function seedDatabase() {
    try {
        console.log('Starting database seeding...');
        
        await db.initialize();
        
        // Insert sample users
        const users = [
            {
                userId: 'admin-001',
                username: 'admin',
                email: 'admin@ecommerce.com',
                password: 'password123',
                role: 'admin',
                firstName: 'System',
                lastName: 'Administrator',
                phone: '123-456-7890',
                address: '123 Admin St, City, Country'
            },
            {
                userId: 'seller-001',
                username: 'seller1',
                email: 'seller1@ecommerce.com',
                password: 'password123',
                role: 'seller',
                firstName: 'John',
                lastName: 'Seller',
                phone: '123-456-7891',
                address: '124 Seller St, City, Country'
            },
            {
                userId: 'seller-002',
                username: 'seller2',
                email: 'seller2@ecommerce.com',
                password: 'password123',
                role: 'seller',
                firstName: 'Jane',
                lastName: 'Merchant',
                phone: '123-456-7892',
                address: '125 Seller St, City, Country'
            },
            {
                userId: 'customer-001',
                username: 'customer1',
                email: 'customer1@ecommerce.com',
                password: 'password123',
                role: 'customer',
                firstName: 'Alice',
                lastName: 'Customer',
                phone: '123-456-7893',
                address: '126 Customer St, City, Country'
            },
            {
                userId: 'customer-002',
                username: 'customer2',
                email: 'customer2@ecommerce.com',
                password: 'password123',
                role: 'customer',
                firstName: 'Bob',
                lastName: 'Buyer',
                phone: '123-456-7894',
                address: '127 Customer St, City, Country'
            },
            {
                userId: 'service-001',
                username: 'service1',
                email: 'service1@ecommerce.com',
                password: 'password123',
                role: 'service',
                firstName: 'Service',
                lastName: 'Coordinator',
                phone: '123-456-7895',
                address: '128 Service St, City, Country'
            }
        ];

        for (const user of users) {
            const hashedPassword = await hashPassword(user.password);
            
            await db.executeQuery(
                `INSERT INTO users (user_id, username, email, password_hash, role, first_name, last_name, phone, address) 
                 VALUES (:userId, :username, :email, :passwordHash, :role, :firstName, :lastName, :phone, :address)`,
                {
                    userId: user.userId,
                    username: user.username,
                    email: user.email,
                    passwordHash: hashedPassword,
                    role: user.role,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    phone: user.phone,
                    address: user.address
                }
            );
            
            console.log(`Created user: ${user.username}`);
        }

        // Insert sample products
        // const products = [
        //     {
        //         productId: 'prod-001',
        //         sellerId: 'seller-001',
        //         name: 'Laptop',
        //         description: 'High-performance laptop with 16GB RAM',
        //         price: 999.99,
        //         stockQuantity: 10,
        //         category: 'Electronics',
        //         imageUrl: '/images/laptop.jpg'
        //     },
        //     {
        //         productId: 'prod-002',
        //         sellerId: 'seller-001',
        //         name: 'Mouse',
        //         description: 'Wireless optical mouse',
        //         price: 29.99,
        //         stockQuantity: 50,
        //         category: 'Electronics',
        //         imageUrl: '/images/mouse.jpg'
        //     },
        //     {
        //         productId: 'prod-003',
        //         sellerId: 'seller-002',
        //         name: 'Desk',
        //         description: 'Ergonomic office desk',
        //         price: 199.99,
        //         stockQuantity: 5,
        //         category: 'Furniture',
        //         imageUrl: '/images/desk.jpg'
        //     },
        //     {
        //         productId: 'prod-004',
        //         sellerId: 'seller-002',
        //         name: 'Chair',
        //         description: 'Comfortable office chair',
        //         price: 149.99,
        //         stockQuantity: 8,
        //         category: 'Furniture',
        //         imageUrl: '/images/chair.jpg'
        //     }
        // ];


        // Insert sample products with real image URLs
const products = [
    {
        productId: 'prod-001',
        sellerId: 'seller-001',
        name: 'Laptop',
        description: 'High-performance laptop with 16GB RAM',
        price: 999.99,
        stockQuantity: 10,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop'
    },
    {
        productId: 'prod-002',
        sellerId: 'seller-001',
        name: 'Mouse',
        description: 'Wireless optical mouse',
        price: 29.99,
        stockQuantity: 50,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop'
    },
    {
        productId: 'prod-003',
        sellerId: 'seller-002',
        name: 'Desk',
        description: 'Ergonomic office desk',
        price: 199.99,
        stockQuantity: 5,
        category: 'Furniture',
        imageUrl: 'https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=400&h=300&fit=crop'
    },
    {
        productId: 'prod-004',
        sellerId: 'seller-002',
        name: 'Chair',
        description: 'Comfortable office chair',
        price: 149.99,
        stockQuantity: 8,
        category: 'Furniture',
        imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop'
    },
    {
        productId: 'prod-005',
        sellerId: 'seller-001',
        name: 'Headphones',
        description: 'Wireless noise-cancelling headphones',
        price: 149.99,
        stockQuantity: 15,
        category: 'Electronics',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop'
    },
    {
        productId: 'prod-006',
        sellerId: 'seller-002',
        name: 'Bookshelf',
        description: 'Modern wooden bookshelf',
        price: 129.99,
        stockQuantity: 6,
        category: 'Furniture',
        imageUrl: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=400&h=300&fit=crop'
    }
];


        for (const product of products) {
            await db.executeQuery(
                `INSERT INTO products (product_id, seller_id, name, description, price, stock_quantity, category, image_url) 
                 VALUES (:productId, :sellerId, :name, :description, :price, :stockQuantity, :category, :imageUrl)`,
                product
            );
            
            console.log(`Created product: ${product.name}`);
        }

        // Insert sample orders
        const orders = [
            {
                orderId: 'order-001',
                customerId: 'customer-001',
                totalAmount: 1029.98,
                status: 'pending',
                shippingAddress: '126 Customer St, City, Country'
            },
            {
                orderId: 'order-002',
                customerId: 'customer-002',
                totalAmount: 349.98,
                status: 'approved',
                shippingAddress: '127 Customer St, City, Country'
            }
        ];

        for (const order of orders) {
            await db.executeQuery(
                `INSERT INTO orders (order_id, customer_id, total_amount, status, shipping_address) 
                 VALUES (:orderId, :customerId, :totalAmount, :status, :shippingAddress)`,
                order
            );
            
            console.log(`Created order: ${order.orderId}`);
        }

        // Insert sample order items
        const orderItems = [
            {
                orderItemId: 'item-001',
                orderId: 'order-001',
                productId: 'prod-001',
                quantity: 1,
                unitPrice: 999.99
            },
            {
                orderItemId: 'item-002',
                orderId: 'order-001',
                productId: 'prod-002',
                quantity: 1,
                unitPrice: 29.99
            },
            {
                orderItemId: 'item-003',
                orderId: 'order-002',
                productId: 'prod-003',
                quantity: 1,
                unitPrice: 199.99
            },
            {
                orderItemId: 'item-004',
                orderId: 'order-002',
                productId: 'prod-004',
                quantity: 1,
                unitPrice: 149.99
            }
        ];

        for (const item of orderItems) {
            await db.executeQuery(
                `INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price) 
                 VALUES (:orderItemId, :orderId, :productId, :quantity, :unitPrice)`,
                item
            );
            
            console.log(`Created order item: ${item.orderItemId}`);
        }

        // Insert sample messages
        const messages = [
            {
                messageId: 'msg-001',
                fromUserId: 'customer-001',
                toUserId: 'service-001',
                subject: 'Order Inquiry',
                messageBody: 'When will my order be delivered?',
                orderId: 'order-001'
            },
            {
                messageId: 'msg-002',
                fromUserId: 'service-001',
                toUserId: 'customer-001',
                subject: 'Order Update',
                messageBody: 'Your order is being processed and will be delivered soon.',
                orderId: 'order-001'
            }
        ];

        for (const message of messages) {
            await db.executeQuery(
                `INSERT INTO messages (message_id, from_user_id, to_user_id, subject, message_body, order_id) 
                 VALUES (:messageId, :fromUserId, :toUserId, :subject, :messageBody, :orderId)`,
                message
            );
            
            console.log(`Created message: ${message.messageId}`);
        }

        console.log('Database seeding completed successfully!');
        
    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        await db.close();
    }
}

seedDatabase();