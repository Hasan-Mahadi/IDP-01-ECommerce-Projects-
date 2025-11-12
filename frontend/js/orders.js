import Api from './api.js';

class Orders {
    constructor() {
        this.api = new Api();
        this.currentFilters = {};
    }

    async loadOrders(filters = {}) {
        try {
            this.currentFilters = { ...this.currentFilters, ...filters };
            const queryString = this.buildQueryString();
            
            const data = await this.api.get(`orders${queryString}`);
            return data.orders || [];
        } catch (error) {
            console.error('Error loading orders:', error);
            throw error;
        }
    }

    async loadOrder(orderId) {
        try {
            const data = await this.api.get(`orders/${orderId}`);
            return data.order;
        } catch (error) {
            console.error('Error loading order:', error);
            throw error;
        }
    }

    async createOrder(orderData) {
        try {
            const data = await this.api.post('orders', orderData);
            return data;
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    }

    async updateOrderStatus(orderId, status) {
        try {
            const data = await this.api.put(`orders/${orderId}/status`, { status });
            return data;
        } catch (error) {
            console.error('Error updating order status:', error);
            throw error;
        }
    }

    async assignOrder(orderId, sellerId) {
        try {
            const data = await this.api.put(`orders/${orderId}/assign`, { sellerId });
            return data;
        } catch (error) {
            console.error('Error assigning order:', error);
            throw error;
        }
    }

    buildQueryString() {
        const params = new URLSearchParams();
        
        if (this.currentFilters.status) {
            params.append('status', this.currentFilters.status);
        }
        
        if (this.currentFilters.customerId) {
            params.append('customerId', this.currentFilters.customerId);
        }
        
        if (this.currentFilters.sellerId) {
            params.append('sellerId', this.currentFilters.sellerId);
        }
        
        const queryString = params.toString();
        return queryString ? `?${queryString}` : '';
    }

    renderOrders(orders, container) {
        if (!orders || orders.length === 0) {
            container.innerHTML = '<p class="no-orders">No orders found</p>';
            return;
        }

        container.innerHTML = `
            <table class="orders-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => `
                        <tr>
                            <td>#${order.ORDER_ID}</td>
                            <td>${new Date(order.ORDER_DATE).toLocaleDateString()}</td>
                            <td>${order.CUSTOMER_NAME}</td>
                            <td>$${order.TOTAL_AMOUNT}</td>
                            <td><span class="status-badge status-${order.STATUS}">${order.STATUS}</span></td>
                            <td>
                                ${this.getOrderActions(order)}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    getOrderActions(order) {
        const user = JSON.parse(localStorage.getItem('userData') || '{}');
        let actions = '';

        actions += `<button class="btn btn-sm btn-secondary view-order" data-order-id="${order.ORDER_ID}">View</button>`;

        if (user.role === 'service') {
            if (order.STATUS === 'pending') {
                actions += `
                    <button class="btn btn-sm btn-success approve-order" data-order-id="${order.ORDER_ID}">Approve</button>
                    <button class="btn btn-sm btn-danger reject-order" data-order-id="${order.ORDER_ID}">Reject</button>
                `;
            } else if (order.STATUS === 'approved') {
                actions += `<button class="btn btn-sm btn-primary assign-order" data-order-id="${order.ORDER_ID}">Assign Seller</button>`;
            }
        } else if (user.role === 'seller' && order.STATUS === 'assigned') {
            actions += `<button class="btn btn-sm btn-success ship-order" data-order-id="${order.ORDER_ID}">Mark Shipped</button>`;
        } else if (user.role === 'admin') {
            // Admin can perform all actions
            if (order.STATUS === 'pending') {
                actions += `
                    <button class="btn btn-sm btn-success approve-order" data-order-id="${order.ORDER_ID}">Approve</button>
                    <button class="btn btn-sm btn-danger reject-order" data-order-id="${order.ORDER_ID}">Reject</button>
                `;
            } else if (order.STATUS === 'approved') {
                actions += `<button class="btn btn-sm btn-primary assign-order" data-order-id="${order.ORDER_ID}">Assign Seller</button>`;
            } else if (order.STATUS === 'assigned') {
                actions += `<button class="btn btn-sm btn-success ship-order" data-order-id="${order.ORDER_ID}">Mark Shipped</button>`;
            }
        }

        return actions;
    }

    setupEventListeners(container) {
        container.addEventListener('click', (e) => {
            const orderId = e.target.getAttribute('data-order-id');
            
            if (e.target.classList.contains('view-order')) {
                this.viewOrderDetails(orderId);
            } else if (e.target.classList.contains('approve-order')) {
                this.approveOrder(orderId);
            } else if (e.target.classList.contains('reject-order')) {
                this.rejectOrder(orderId);
            } else if (e.target.classList.contains('assign-order')) {
                this.showAssignSellerModal(orderId);
            } else if (e.target.classList.contains('ship-order')) {
                this.shipOrder(orderId);
            }
        });
    }

    async viewOrderDetails(orderId) {
        try {
            const order = await this.loadOrder(orderId);
            this.showOrderDetailsModal(order);
        } catch (error) {
            this.showNotification('Error loading order details', 'error');
        }
    }

    async approveOrder(orderId) {
        try {
            await this.updateOrderStatus(orderId, 'approved');
            this.showNotification('Order approved successfully!', 'success');
            this.refreshOrdersList();
        } catch (error) {
            this.showNotification('Error approving order', 'error');
        }
    }

    async rejectOrder(orderId) {
        try {
            await this.updateOrderStatus(orderId, 'rejected');
            this.showNotification('Order rejected successfully!', 'success');
            this.refreshOrdersList();
        } catch (error) {
            this.showNotification('Error rejecting order', 'error');
        }
    }

    async shipOrder(orderId) {
        try {
            await this.updateOrderStatus(orderId, 'shipped');
            this.showNotification('Order marked as shipped!', 'success');
            this.refreshOrdersList();
        } catch (error) {
            this.showNotification('Error updating order status', 'error');
        }
    }

    showOrderDetailsModal(order) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h3>Order Details - #${order.ORDER_ID}</h3>
                <div class="order-details">
                    <div class="detail-group">
                        <h4>Customer Information</h4>
                        <p><strong>Name:</strong> ${order.CUSTOMER_NAME}</p>
                        <p><strong>Email:</strong> ${order.CUSTOMER_EMAIL}</p>
                        <p><strong>Shipping Address:</strong> ${order.SHIPPING_ADDRESS}</p>
                    </div>
                    
                    <div class="detail-group">
                        <h4>Order Information</h4>
                        <p><strong>Order Date:</strong> ${new Date(order.ORDER_DATE).toLocaleString()}</p>
                        <p><strong>Status:</strong> <span class="status-badge status-${order.STATUS}">${order.STATUS}</span></p>
                        <p><strong>Total Amount:</strong> $${order.TOTAL_AMOUNT}</p>
                        ${order.APPROVED_BY_NAME ? `<p><strong>Approved By:</strong> ${order.APPROVED_BY_NAME}</p>` : ''}
                        ${order.ASSIGNED_SELLER_ID ? `<p><strong>Assigned Seller:</strong> ${order.SELLER_NAME}</p>` : ''}
                    </div>
                    
                    <div class="detail-group">
                        <h4>Order Items</h4>
                        <table class="items-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Unit Price</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${order.items ? order.items.map(item => `
                                    <tr>
                                        <td>${item.PRODUCT_NAME}</td>
                                        <td>${item.QUANTITY}</td>
                                        <td>$${item.UNIT_PRICE}</td>
                                        <td>$${(item.QUANTITY * item.UNIT_PRICE).toFixed(2)}</td>
                                    </tr>
                                `).join('') : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners for modal
        modal.querySelector('.close').addEventListener('click', () => modal.remove());
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }

    async showAssignSellerModal(orderId) {
        try {
            // Load available sellers
            const sellers = await this.loadSellers();
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h3>Assign Seller to Order #${orderId}</h3>
                    <form id="assignSellerForm">
                        <div class="form-group">
                            <label for="sellerSelect">Select Seller:</label>
                            <select id="sellerSelect" name="sellerId" required>
                                <option value="">Choose a seller...</option>
                                ${sellers.map(seller => `
                                    <option value="${seller.USER_ID}">${seller.USERNAME} - ${seller.FIRST_NAME} ${seller.LAST_NAME}</option>
                                `).join('')}
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary">Assign Seller</button>
                    </form>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Add event listeners for modal
            modal.querySelector('.close').addEventListener('click', () => modal.remove());
            modal.querySelector('#assignSellerForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                await this.assignOrderToSeller(orderId, formData.get('sellerId'));
                modal.remove();
            });
            
            // Close modal when clicking outside
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.remove();
            });
        } catch (error) {
            this.showNotification('Error loading sellers', 'error');
        }
    }

    async loadSellers() {
        try {
            const data = await this.api.get('users?role=seller');
            return data.users || [];
        } catch (error) {
            console.error('Error loading sellers:', error);
            return [];
        }
    }

    async assignOrderToSeller(orderId, sellerId) {
        try {
            await this.assignOrder(orderId, sellerId);
            this.showNotification('Order assigned to seller successfully!', 'success');
            this.refreshOrdersList();
        } catch (error) {
            this.showNotification('Error assigning order to seller', 'error');
        }
    }

    refreshOrdersList() {
        // Trigger refresh of orders list in parent component
        if (typeof window.loadOrders === 'function') {
            window.loadOrders();
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 4px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

export default Orders;