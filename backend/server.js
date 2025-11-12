// const http = require('http');
// const url = require('url');
// const { StringDecoder } = require('string_decoder');
// const db = require('./config/database');
// const authRoutes = require('./routes/auth');
// const productRoutes = require('./routes/products');
// const orderRoutes = require('./routes/orders');
// const userRoutes = require('./routes/users');
// const messageRoutes = require('./routes/messages');

// class Router {
//     constructor() {
//         this.routes = {
//             GET: {},
//             POST: {},
//             PUT: {},
//             DELETE: {}
//         };
//     }

//     get(path, handler) {
//         this.routes.GET[path] = handler;
//     }

//     post(path, handler) {
//         this.routes.POST[path] = handler;
//     }

//     put(path, handler) {
//         this.routes.PUT[path] = handler;
//     }

//     delete(path, handler) {
//         this.routes.DELETE[path] = handler;
//     }

//     handle(req, res) {
//         const parsedUrl = url.parse(req.url, true);
//         const path = parsedUrl.pathname.replace(/^\/+|\/+$/g, '');
//         const method = req.method.toUpperCase();
//         const query = parsedUrl.query;
//         const headers = req.headers;

//         const decoder = new StringDecoder('utf-8');
//         let buffer = '';

//         req.on('data', (data) => {
//             buffer += decoder.write(data);
//         });

//         req.on('end', async () => {
//             buffer += decoder.end();

//             const chosenHandler = this.routes[method] && this.routes[method][path] 
//                 ? this.routes[method][path] 
//                 : this.notFound;

//             const data = {
//                 path,
//                 query,
//                 method,
//                 headers,
//                 payload: buffer ? JSON.parse(buffer) : {}
//             };

//             try {
//                 await chosenHandler(data, (statusCode, response) => {
//                     statusCode = typeof statusCode === 'number' ? statusCode : 200;
//                     response = typeof response === 'object' ? response : {};

//                     const responseString = JSON.stringify(response);

//                     res.setHeader('Content-Type', 'application/json');
//                     res.setHeader('Access-Control-Allow-Origin', '*');
//                     res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
//                     res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

//                     res.writeHead(statusCode);
//                     res.end(responseString);

//                     console.log(`Response: ${statusCode} ${responseString}`);
//                 });
//             } catch (error) {
//                 console.error('Handler error:', error);
//                 res.writeHead(500);
//                 res.end(JSON.stringify({ error: 'Internal Server Error' }));
//             }
//         });
//     }

//     notFound(data, callback) {
//         callback(404, { error: 'Route not found' });
//     }
// }

// const router = new Router();

// // Auth routes
// router.post('auth/register', authRoutes.register);
// router.post('auth/login', authRoutes.login);

// // Product routes
// router.get('products', productRoutes.getProducts);
// router.get('products/:id', productRoutes.getProduct);
// router.post('products', productRoutes.createProduct);
// router.put('products/:id', productRoutes.updateProduct);
// router.delete('products/:id', productRoutes.deleteProduct);

// // Order routes
// router.get('orders', orderRoutes.getOrders);
// router.get('orders/:id', orderRoutes.getOrder);
// router.post('orders', orderRoutes.createOrder);
// router.put('orders/:id/status', orderRoutes.updateOrderStatus);
// router.put('orders/:id/assign', orderRoutes.assignOrder);

// // User routes
// router.get('users', userRoutes.getUsers);
// router.get('users/:id', userRoutes.getUser);
// router.put('users/:id', userRoutes.updateUser);
// router.delete('users/:id', userRoutes.deleteUser);

// // Message routes
// router.get('messages', messageRoutes.getMessages);
// router.post('messages', messageRoutes.createMessage);
// router.put('messages/:id/read', messageRoutes.markAsRead);

// const server = http.createServer((req, res) => {
//     if (req.method === 'OPTIONS') {
//         res.writeHead(200);
//         res.end();
//         return;
//     }
//     router.handle(req, res);
// });

// const PORT = process.env.PORT || 3000;

// // Initialize database and start server
// async function startServer() {
//     try {
//         await db.initialize();
//         console.log('Database connected successfully');
        
//         server.listen(PORT, () => {
//             console.log(`Server running on port ${PORT}`);
//         });
//     } catch (error) {
//         console.error('Failed to start server:', error);
//         process.exit(1);
//     }
// }

// startServer();

// module.exports = server;

const http = require('http');
const url = require('url');
const { StringDecoder } = require('string_decoder');
const db = require('./config/database');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages');

class Router {
    constructor() {
        this.routes = {
            GET: {},
            POST: {},
            PUT: {},
            DELETE: {},
            OPTIONS: {}
        };
    }

    get(path, handler) {
        this.routes.GET[path] = handler;
    }

    post(path, handler) {
        this.routes.POST[path] = handler;
    }

    put(path, handler) {
        this.routes.PUT[path] = handler;
    }

    delete(path, handler) {
        this.routes.DELETE[path] = handler;
    }

    options(path, handler) {
        this.routes.OPTIONS[path] = handler;
    }

    handle(req, res) {
        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname.replace(/^\/+|\/+$/g, '');
        const method = req.method.toUpperCase();
        const query = parsedUrl.query;
        const headers = req.headers;

        // Set CORS headers
        res.setHeader('Access-Control-Allow-Origin', 'http://localhost:8000');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Credentials', 'true');

        // Handle preflight OPTIONS request
        if (method === 'OPTIONS') {
            res.writeHead(200);
            res.end();
            return;
        }

        const decoder = new StringDecoder('utf-8');
        let buffer = '';

        req.on('data', (data) => {
            buffer += decoder.write(data);
        });

        req.on('end', async () => {
            buffer += decoder.end();

            const chosenHandler = this.routes[method] && this.routes[method][path] 
                ? this.routes[method][path] 
                : this.notFound;

            const data = {
                path,
                query,
                method,
                headers,
                payload: buffer ? this.safeJsonParse(buffer) : {}
            };

            try {
                await chosenHandler(data, (statusCode, response) => {
                    statusCode = typeof statusCode === 'number' ? statusCode : 200;
                    response = typeof response === 'object' ? response : {};

                    const responseString = JSON.stringify(response);

                    res.setHeader('Content-Type', 'application/json');
                    res.writeHead(statusCode);
                    res.end(responseString);

                    console.log(`Response: ${statusCode} ${method} /${path}`);
                });
            } catch (error) {
                console.error('Handler error:', error);
                res.writeHead(500);
                res.end(JSON.stringify({ error: 'Internal Server Error' }));
            }
        });
    }

    safeJsonParse(str) {
        try {
            return JSON.parse(str);
        } catch (error) {
            return {};
        }
    }

    notFound(data, callback) {
        callback(404, { error: 'Route not found' });
    }
}

const router = new Router();

// Auth routes
router.post('auth/register', authRoutes.register);
router.post('auth/login', authRoutes.login);

// Product routes
router.get('products', productRoutes.getProducts);
router.get('products/:id', productRoutes.getProduct);
router.post('products', productRoutes.createProduct);
router.put('products/:id', productRoutes.updateProduct);
router.delete('products/:id', productRoutes.deleteProduct);

// Order routes
router.get('orders', orderRoutes.getOrders);
router.get('orders/:id', orderRoutes.getOrder);
router.post('orders', orderRoutes.createOrder);
router.put('orders/:id/status', orderRoutes.updateOrderStatus);
router.put('orders/:id/assign', orderRoutes.assignOrder);

// User routes
router.get('users', userRoutes.getUsers);
router.get('users/:id', userRoutes.getUser);
router.put('users/:id', userRoutes.updateUser);
router.delete('users/:id', userRoutes.deleteUser);

// Message routes
router.get('messages', messageRoutes.getMessages);
router.post('messages', messageRoutes.createMessage);
router.put('messages/:id/read', messageRoutes.markAsRead);

// Handle OPTIONS for all routes
router.options('auth/register', (data, callback) => callback(200, {}));
router.options('auth/login', (data, callback) => callback(200, {}));
router.options('products', (data, callback) => callback(200, {}));
router.options('products/:id', (data, callback) => callback(200, {}));
router.options('orders', (data, callback) => callback(200, {}));
router.options('orders/:id', (data, callback) => callback(200, {}));
router.options('users', (data, callback) => callback(200, {}));
router.options('users/:id', (data, callback) => callback(200, {}));
router.options('messages', (data, callback) => callback(200, {}));
router.options('messages/:id/read', (data, callback) => callback(200, {}));

const server = http.createServer((req, res) => {
    router.handle(req, res);
});

const PORT = process.env.PORT || 3000;

// Initialize database and start server
async function startServer() {
    try {
        await db.initialize();
        console.log('Database connected successfully');
        
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`CORS enabled for: http://localhost:8000`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

module.exports = server;