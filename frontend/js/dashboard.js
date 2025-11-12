class Dashboard {
    constructor(app) {
        this.app = app;
        this.currentSection = 'overview';
    }

    async load() {
        if (!this.app.currentUser) {
            this.app.showNotification('Please login to access dashboard', 'error');
            return;
        }

        // Create dashboard structure if it doesn't exist
        if (!document.getElementById('dashboardPage')) {
            this.createDashboard();
        }

        this.app.showPage('dashboardPage');
        this.showSection('overview');
    }

    createDashboard() {
        const mainContent = document.getElementById('mainContent');
        const dashboardHTML = `
            <div id="dashboardPage" class="page">
                <div class="dashboard">
                    <div class="sidebar">
                        <h3>Dashboard</h3>
                        <ul class="sidebar-menu" id="dashboardMenu">
                            <li><a href="#" data-section="overview" class="active">Overview</a></li>
                            ${this.getMenuItems()}
                        </ul>
                    </div>
                    <div class="dashboard-content">
                        <div id="dashboardSections">
                            ${this.getSectionHTML()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        mainContent.insertAdjacentHTML('beforeend', dashboardHTML);
        this.setupDashboardEvents();
    }

    getMenuItems() {
        const { role } = this.app.currentUser;
        let menuItems = '';

        if (role === 'customer') {
            menuItems = `
                <li><a href="#" data-section="products">Browse Products</a></li>
                <li><a href="#" data-section="orders">My Orders</a></li>
                <li><a href="#" data-section="messages">Messages</a></li>
            `;
        } else if (role === 'seller') {
            menuItems = `
                <li><a href="#" data-section="products">My Products</a></li>
                <li><a href="#" data-section="addProduct">Add Product</a></li>
                <li><a href="#" data-section="orders">Orders</a></li>
                <li><a href="#" data-section="messages">Messages</a></li>
            `;
        } else if (role === 'service') {
            menuItems = `
                <li><a href="#" data-section="orders">Manage Orders</a></li>
                <li><a href="#" data-section="messages">Messages</a></li>
                <li><a href="#" data-section="sellers">Sellers</a></li>
            `;
        } else if (role === 'admin') {
            menuItems = `
                <li><a href="#" data-section="users">Users</a></li>
                <li><a href="#" data-section="products">Products</a></li>
                <li><a href="#" data-section="orders">Orders</a></li>
                <li><a href="#" data-section="messages">Messages</a></li>
                <li><a href="#" data-section="reports">Reports</a></li>
            `;
        }

        return menuItems;
    }

    getSectionHTML() {
        const { role } = this.app.currentUser;
        
        return `
            <div id="overviewSection" class="section active">
                <h2>Welcome, ${this.app.currentUser.firstName}!</h2>
                <p>Role: ${role}</p>
                <div id="overviewStats"></div>
            </div>
            
            <div id="productsSection" class="section">
                <h2>${role === 'seller' ? 'My Products' : 'Products'}</h2>
                <div id="productsList"></div>
            </div>
            
            <div id="addProductSection" class="section">
                <h2>Add New Product</h2>
                <form id="addProductForm">
                    <div class="form-group">
                        <label for="productName">Product Name:</label>
                        <input type="text" id="productName" name="name" required>
                    </div>
                    <div class="form-group">
                        <label for="productDescription">Description:</label>
                        <textarea id="productDescription" name="description"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="productPrice">Price:</label>
                        <input type="number" id="productPrice" name="price" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="productStock">Stock Quantity:</label>
                        <input type="number" id="productStock" name="stockQuantity" required>
                    </div>
                    <div class="form-group">
                        <label for="productCategory">Category:</label>
                        <input type="text" id="productCategory" name="category">
                    </div>
                    <div class="form-group">
                        <label for="productImage">Image URL:</label>
                        <input type="url" id="productImage" name="imageUrl">
                    </div>
                    <button type="submit" class="btn btn-primary">Add Product</button>
                </form>
            </div>
            
            <div id="ordersSection" class="section">
                <h2>Orders</h2>
                <div id="ordersList"></div>
            </div>
            
            <div id="messagesSection" class="section">
                <h2>Messages</h2>
                <div class="message-actions">
                    <button class="btn btn-primary" onclick="app.dashboard.showNewMessageForm()">New Message</button>
                </div>
                <div id="messagesList" class="message-list"></div>
                <div id="newMessageForm" style="display: none; margin-top: 2rem;">
                    <h3>Compose Message</h3>
                    <form id="sendMessageForm">
                        <div class="form-group">
                            <label for="messageTo">To:</label>
                            <select id="messageTo" name="toUserId" required></select>
                        </div>
                        <div class="form-group">
                            <label for="messageOrder">Order (optional):</label>
                            <select id="messageOrder" name="orderId">
                                <option value="">Select Order</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="messageSubject">Subject:</label>
                            <input type="text" id="messageSubject" name="subject">
                        </div>
                        <div class="form-group">
                            <label for="messageBody">Message:</label>
                            <textarea id="messageBody" name="messageBody" required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Send Message</button>
                        <button type="button" class="btn btn-secondary" onclick="app.dashboard.hideNewMessageForm()">Cancel</button>
                    </form>
                </div>
            </div>
            
            <div id="usersSection" class="section">
                <h2>User Management</h2>
                <div id="usersList"></div>
            </div>
            
            <div id="sellersSection" class="section">
                <h2>Seller Management</h2>
                <div id="sellersList"></div>
            </div>
            
            <div id="reportsSection" class="section">
                <h2>Reports</h2>
                <div id="reportsContent"></div>
            </div>
        `;
    }

    setupDashboardEvents() {
        // Menu click events
        document.getElementById('dashboardMenu').addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.tagName === 'A') {
                const section = e.target.getAttribute('data-section');
                this.showSection(section);
                
                // Update active menu item
                document.querySelectorAll('#dashboardMenu a').forEach(link => {
                    link.classList.remove('active');
                });
                e.target.classList.add('active');
            }
        });

        // Add product form
        const addProductForm = document.getElementById('addProductForm');
        if (addProductForm) {
            addProductForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addProduct();
            });
        }

        // Send message form
        const sendMessageForm = document.getElementById('sendMessageForm');
        if (sendMessageForm) {
            sendMessageForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.sendMessage();
            });
        }
    }

    async showSection(section) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.remove('active');
        });

        // Show selected section
        const sectionElement = document.getElementById(`${section}Section`);
        if (sectionElement) {
            sectionElement.classList.add('active');
            this.currentSection = section;
            
            // Load section data
            await this.loadSectionData(section);
        }
    }

    async loadSectionData(section) {
        switch (section) {
            case 'overview':
                await this.loadOverview();
                break;
            case 'products':
                await this.loadProducts();
                break;
            case 'orders':
                await this.loadOrders();
                break;
            case 'messages':
                await this.loadMessages();
                break;
            case 'users':
                await this.loadUsers();
                break;
            case 'sellers':
                await this.loadSellers();
                break;
            case 'reports':
                await this.loadReports();
                break;
        }
    }

    async loadOverview() {
        const statsElement = document.getElementById('overviewStats');
        const { role } = this.app.currentUser;

        try {
            let statsHTML = '';
            
            if (role === 'customer') {
                const orders = await this.app.apiCall('orders');
                statsHTML = `
                    <div class="feature-card">
                        <h3>My Orders</h3>
                        <p>Total: ${orders.orders.length}</p>
                    </div>
                `;
            } else if (role === 'seller') {
                const [products, orders] = await Promise.all([
                    this.app.apiCall('products?sellerId=' + this.app.currentUser.userId),
                    this.app.apiCall('orders')
                ]);
                
                statsHTML = `
                    <div class="feature-card">
                        <h3>My Products</h3>
                        <p>Total: ${products.products.length}</p>
                    </div>
                    <div class="feature-card">
                        <h3>Orders</h3>
                        <p>Total: ${orders.orders.length}</p>
                    </div>
                `;
            } else if (role === 'service' || role === 'admin') {
                const [orders, users, products] = await Promise.all([
                    this.app.apiCall('orders'),
                    this.app.apiCall('users'),
                    this.app.apiCall('products')
                ]);
                
                statsHTML = `
                    <div class="feature-card">
                        <h3>Total Orders</h3>
                        <p>${orders.orders.length}</p>
                    </div>
                    <div class="feature-card">
                        <h3>Total Users</h3>
                        <p>${users.users.length}</p>
                    </div>
                    <div class="feature-card">
                        <h3>Total Products</h3>
                        <p>${products.products.length}</p>
                    </div>
                `;
            }
            
            statsElement.innerHTML = statsHTML;
        } catch (error) {
            statsElement.innerHTML = '<p>Error loading overview data</p>';
        }
    }

    async loadProducts() {
        const productsList = document.getElementById('productsList');
        const { role } = this.app.currentUser;

        try {
            let endpoint = 'products';
            if (role === 'seller') {
                endpoint += '?sellerId=' + this.app.currentUser.userId;
            }

            const data = await this.app.apiCall(endpoint);
            
            if (data.products.length === 0) {
                productsList.innerHTML = '<p>No products found</p>';
                return;
            }

            productsList.innerHTML = data.products.map(product => `
                <div class="product-card">
                    <div class="product-image">
                        ${product.IMAGE_URL ? 
                            `<img src="${product.IMAGE_URL}" alt="${product.NAME}" style="max-width: 100%; max-height: 200px;">` : 
                            'No Image'
                        }
                    </div>
                    <div class="product-name">${product.NAME}</div>
                    <div class="product-price">$${product.PRICE}</div>
                    <div class="product-category">${product.CATEGORY}</div>
                    <div class="product-stock">Stock: ${product.STOCK_QUANTITY}</div>
                    ${role === 'seller' || role === 'admin' ? `
                        <div class="product-actions" style="margin-top: 1rem;">
                            <button class="btn btn-primary" onclick="app.dashboard.editProduct('${product.PRODUCT_ID}')">Edit</button>
                            <button class="btn btn-danger" onclick="app.dashboard.deleteProduct('${product.PRODUCT_ID}')">Delete</button>
                        </div>
                    ` : ''}
                    ${role === 'customer' ? `
                        <button class="btn btn-primary" style="margin-top: 1rem;" onclick="app.dashboard.addToCart('${product.PRODUCT_ID}')">Add to Cart</button>
                    ` : ''}
                </div>
            `).join('');
        } catch (error) {
            productsList.innerHTML = '<p>Error loading products</p>';
        }
    }

    async loadOrders() {
        const ordersList = document.getElementById('ordersList');
        const { role } = this.app.currentUser;

        try {
            const data = await this.app.apiCall('orders');
            
            if (data.orders.length === 0) {
                ordersList.innerHTML = '<p>No orders found</p>';
                return;
            }

            ordersList.innerHTML = `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.orders.map(order => `
                            <tr>
                                <td>${order.ORDER_ID}</td>
                                <td>${new Date(order.ORDER_DATE).toLocaleDateString()}</td>
                                <td>$${order.TOTAL_AMOUNT}</td>
                                <td class="status-${order.STATUS}">${order.STATUS}</td>
                                <td>
                                    <button class="btn btn-primary" onclick="app.dashboard.viewOrder('${order.ORDER_ID}')">View</button>
                                    ${this.getOrderActions(order)}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            ordersList.innerHTML = '<p>Error loading orders</p>';
        }
    }

    getOrderActions(order) {
        const { role } = this.app.currentUser;
        let actions = '';

        if (role === 'service') {
            if (order.STATUS === 'pending') {
                actions = `
                    <button class="btn btn-success" onclick="app.dashboard.updateOrderStatus('${order.ORDER_ID}', 'approved')">Approve</button>
                    <button class="btn btn-danger" onclick="app.dashboard.updateOrderStatus('${order.ORDER_ID}', 'rejected')">Reject</button>
                `;
            } else if (order.STATUS === 'approved') {
                actions = `<button class="btn btn-primary" onclick="app.dashboard.showAssignSellerForm('${order.ORDER_ID}')">Assign Seller</button>`;
            }
        } else if (role === 'seller' && order.STATUS === 'assigned') {
            actions = `<button class="btn btn-success" onclick="app.dashboard.updateOrderStatus('${order.ORDER_ID}', 'shipped')">Mark Shipped</button>`;
        }

        return actions;
    }

    // Additional methods for products, orders, messages, users would be implemented here
    // For brevity, showing the structure - full implementation would include all CRUD operations

    showNewMessageForm() {
        document.getElementById('newMessageForm').style.display = 'block';
        this.loadRecipients();
        this.loadUserOrders();
    }

    hideNewMessageForm() {
        document.getElementById('newMessageForm').style.display = 'none';
        document.getElementById('sendMessageForm').reset();
    }

    async loadRecipients() {
        const messageTo = document.getElementById('messageTo');
        const { role } = this.app.currentUser;

        try {
            let users = [];
            
            if (role === 'customer' || role === 'seller') {
                // Can only message service
                users = await this.app.apiCall('users?role=service');
            } else if (role === 'service') {
                // Can message customers and sellers
                const [customers, sellers] = await Promise.all([
                    this.app.apiCall('users?role=customer'),
                    this.app.apiCall('users?role=seller')
                ]);
                users = [...customers.users, ...sellers.users];
            } else if (role === 'admin') {
                // Can message anyone
                users = await this.app.apiCall('users');
            }

            messageTo.innerHTML = users.users.map(user => 
                `<option value="${user.USER_ID}">${user.USERNAME} (${user.ROLE})</option>`
            ).join('');
        } catch (error) {
            console.error('Error loading recipients:', error);
        }
    }

    async loadUserOrders() {
        const messageOrder = document.getElementById('messageOrder');
        const { role } = this.app.currentUser;

        try {
            const orders = await this.app.apiCall('orders');
            
            messageOrder.innerHTML = '<option value="">Select Order</option>' +
                orders.orders.map(order => 
                    `<option value="${order.ORDER_ID}">Order #${order.ORDER_ID} - $${order.TOTAL_AMOUNT}</option>`
                ).join('');
        } catch (error) {
            console.error('Error loading orders:', error);
        }
    }

    async sendMessage() {
        const form = document.getElementById('sendMessageForm');
        const formData = new FormData(form);

        try {
            const messageData = {
                toUserId: formData.get('toUserId'),
                subject: formData.get('subject'),
                messageBody: formData.get('messageBody'),
                orderId: formData.get('orderId') || undefined
            };

            await this.app.apiCall('messages', {
                method: 'POST',
                body: JSON.stringify(messageData)
            });

            this.app.showNotification('Message sent successfully!');
            this.hideNewMessageForm();
            this.loadMessages(); // Refresh messages list
        } catch (error) {
            this.app.showNotification('Error sending message: ' + error.message, 'error');
        }
    }

    async loadMessages() {
        const messagesList = document.getElementById('messagesList');

        try {
            const data = await this.app.apiCall('messages');
            
            if (data.messages.length === 0) {
                messagesList.innerHTML = '<p>No messages found</p>';
                return;
            }

            messagesList.innerHTML = data.messages.map(message => `
                <div class="message ${message.IS_READ === 0 ? 'unread' : ''}">
                    <div class="message-header">
                        <span class="message-sender">From: ${message.FROM_USERNAME}</span>
                        <span class="message-time">${new Date(message.CREATED_AT).toLocaleString()}</span>
                    </div>
                    <div class="message-subject"><strong>${message.SUBJECT || 'No Subject'}</strong></div>
                    <div class="message-body">${message.MESSAGE_BODY}</div>
                    ${message.ORDER_ID ? `<div class="message-order">Order: ${message.ORDER_ID}</div>` : ''}
                    ${message.IS_READ === 0 ? `
                        <button class="btn btn-primary" onclick="app.dashboard.markMessageAsRead('${message.MESSAGE_ID}')">Mark as Read</button>
                    ` : ''}
                </div>
            `).join('');
        } catch (error) {
            messagesList.innerHTML = '<p>Error loading messages</p>';
        }
    }

    async markMessageAsRead(messageId) {
        try {
            await this.app.apiCall(`messages/${messageId}/read`, {
                method: 'PUT'
            });
            
            this.app.showNotification('Message marked as read');
            this.loadMessages(); // Refresh messages list
        } catch (error) {
            this.app.showNotification('Error updating message', 'error');
        }
    }

    // Placeholder methods for other functionalities
    async addProduct() {
        // Implementation for adding product
    }

    async updateOrderStatus(orderId, status) {
        // Implementation for updating order status
    }

    async loadUsers() {
        // Implementation for loading users (admin only)
    }

    async loadSellers() {
        // Implementation for loading sellers (service only)
    }

    async loadReports() {
        // Implementation for loading reports (admin only)
    }
}

export default Dashboard;