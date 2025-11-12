import Api from './api.js';

class Products {
    constructor() {
        this.api = new Api();
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.currentFilters = {};
    }

    async loadProducts(filters = {}) {
        try {
            this.currentFilters = { ...this.currentFilters, ...filters };
            const queryString = this.buildQueryString();
            
            const data = await this.api.get(`products${queryString}`);
            return data.products || [];
        } catch (error) {
            console.error('Error loading products:', error);
            throw error;
        }
    }

    async loadProduct(productId) {
        try {
            const data = await this.api.get(`products/${productId}`);
            return data.product;
        } catch (error) {
            console.error('Error loading product:', error);
            throw error;
        }
    }

    async createProduct(productData) {
        try {
            const data = await this.api.post('products', productData);
            return data;
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    }

    async updateProduct(productId, productData) {
        try {
            const data = await this.api.put(`products/${productId}`, productData);
            return data;
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    async deleteProduct(productId) {
        try {
            const data = await this.api.delete(`products/${productId}`);
            return data;
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }

    async getCategories() {
        try {
            // This would typically come from an API endpoint
            // For now, we'll extract from existing products
            const products = await this.loadProducts();
            const categories = [...new Set(products.map(p => p.CATEGORY).filter(Boolean))];
            return categories;
        } catch (error) {
            console.error('Error getting categories:', error);
            return [];
        }
    }

    buildQueryString() {
        const params = new URLSearchParams();
        
        if (this.currentFilters.category) {
            params.append('category', this.currentFilters.category);
        }
        
        if (this.currentFilters.sellerId) {
            params.append('sellerId', this.currentFilters.sellerId);
        }
        
        if (this.currentFilters.search) {
            params.append('search', this.currentFilters.search);
        }
        
        if (this.currentFilters.page) {
            params.append('page', this.currentFilters.page);
        }
        
        if (this.currentFilters.limit) {
            params.append('limit', this.currentFilters.limit);
        }
        
        const queryString = params.toString();
        return queryString ? `?${queryString}` : '';
    }

    renderProducts(products, container) {
        if (!products || products.length === 0) {
            container.innerHTML = '<p class="no-products">No products found</p>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.PRODUCT_ID}">
                <div class="product-image">
                    ${product.IMAGE_URL ? 
                        `<img src="${product.IMAGE_URL}" alt="${product.NAME}" onerror="this.style.display='none'">` : 
                        '<div class="no-image">No Image</div>'
                    }
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.NAME}</h3>
                    <p class="product-description">${product.DESCRIPTION || 'No description available'}</p>
                    <div class="product-meta">
                        <span class="product-price">$${product.PRICE}</span>
                        <span class="product-stock">${product.STOCK_QUANTITY} in stock</span>
                    </div>
                    <div class="product-category">${product.CATEGORY || 'Uncategorized'}</div>
                    <div class="product-seller">Sold by: ${product.SELLER_NAME || 'Unknown Seller'}</div>
                </div>
                <div class="product-actions">
                    ${this.getProductActions(product)}
                </div>
            </div>
        `).join('');
    }

    getProductActions(product) {
        const user = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (user.role === 'customer') {
            return `
                <button class="btn btn-primary btn-sm add-to-cart" 
                        data-product-id="${product.PRODUCT_ID}"
                        ${product.STOCK_QUANTITY === 0 ? 'disabled' : ''}>
                    ${product.STOCK_QUANTITY === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
                <button class="btn btn-secondary btn-sm view-details" 
                        data-product-id="${product.PRODUCT_ID}">
                    View Details
                </button>
            `;
        } else if (user.role === 'seller' && product.SELLER_ID === user.userId) {
            return `
                <button class="btn btn-primary btn-sm edit-product" 
                        data-product-id="${product.PRODUCT_ID}">
                    Edit
                </button>
                <button class="btn btn-danger btn-sm delete-product" 
                        data-product-id="${product.PRODUCT_ID}">
                    Delete
                </button>
            `;
        } else if (user.role === 'admin') {
            return `
                <button class="btn btn-primary btn-sm edit-product" 
                        data-product-id="${product.PRODUCT_ID}">
                    Edit
                </button>
                <button class="btn btn-danger btn-sm delete-product" 
                        data-product-id="${product.PRODUCT_ID}">
                    Delete
                </button>
            `;
        }
        
        return '';
    }

    setupEventListeners(container) {
        container.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-product-id');
            
            if (e.target.classList.contains('add-to-cart')) {
                this.addToCart(productId);
            } else if (e.target.classList.contains('view-details')) {
                this.viewProductDetails(productId);
            } else if (e.target.classList.contains('edit-product')) {
                this.editProduct(productId);
            } else if (e.target.classList.contains('delete-product')) {
                this.deleteProduct(productId);
            }
        });
    }

    async addToCart(productId) {
        try {
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const existingItem = cart.find(item => item.productId === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                const product = await this.loadProduct(productId);
                cart.push({
                    productId: product.PRODUCT_ID,
                    name: product.NAME,
                    price: product.PRICE,
                    quantity: 1,
                    imageUrl: product.IMAGE_URL
                });
            }
            
            localStorage.setItem('cart', JSON.stringify(cart));
            this.showNotification('Product added to cart!', 'success');
            
            // Update cart count in navbar if exists
            this.updateCartCount();
        } catch (error) {
            this.showNotification('Error adding product to cart', 'error');
        }
    }

    viewProductDetails(productId) {
        // Navigate to product details page or show modal
        window.location.href = `product-details.html?id=${productId}`;
    }

    async editProduct(productId) {
        try {
            const product = await this.loadProduct(productId);
            this.showEditProductModal(product);
        } catch (error) {
            this.showNotification('Error loading product details', 'error');
        }
    }

    async deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await this.api.delete(`products/${productId}`);
                this.showNotification('Product deleted successfully!', 'success');
                
                // Refresh products list
                if (typeof window.loadProducts === 'function') {
                    window.loadProducts();
                }
            } catch (error) {
                this.showNotification('Error deleting product', 'error');
            }
        }
    }

    showEditProductModal(product) {
        // Implementation for edit product modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close">&times;</span>
                <h3>Edit Product</h3>
                <form id="editProductForm">
                    <input type="hidden" name="productId" value="${product.PRODUCT_ID}">
                    <div class="form-group">
                        <label>Name:</label>
                        <input type="text" name="name" value="${product.NAME}" required>
                    </div>
                    <div class="form-group">
                        <label>Description:</label>
                        <textarea name="description">${product.DESCRIPTION || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Price:</label>
                        <input type="number" name="price" value="${product.PRICE}" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label>Stock Quantity:</label>
                        <input type="number" name="stockQuantity" value="${product.STOCK_QUANTITY}" required>
                    </div>
                    <div class="form-group">
                        <label>Category:</label>
                        <input type="text" name="category" value="${product.CATEGORY || ''}">
                    </div>
                    <div class="form-group">
                        <label>Image URL:</label>
                        <input type="url" name="imageUrl" value="${product.IMAGE_URL || ''}">
                    </div>
                    <button type="submit" class="btn btn-primary">Update Product</button>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners for modal
        modal.querySelector('.close').addEventListener('click', () => modal.remove());
        modal.querySelector('#editProductForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleEditProduct(e.target);
            modal.remove();
        });
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }

    async handleEditProduct(form) {
        const formData = new FormData(form);
        const productData = {
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')),
            stockQuantity: parseInt(formData.get('stockQuantity')),
            category: formData.get('category'),
            imageUrl: formData.get('imageUrl')
        };
        
        try {
            await this.updateProduct(formData.get('productId'), productData);
            this.showNotification('Product updated successfully!', 'success');
            
            // Refresh products list
            if (typeof window.loadProducts === 'function') {
                window.loadProducts();
            }
        } catch (error) {
            this.showNotification('Error updating product', 'error');
        }
    }

    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
        
        const cartCountElement = document.getElementById('cartCount');
        if (cartCountElement) {
            cartCountElement.textContent = cartCount;
        }
    }

    showNotification(message, type = 'info') {
        // Implementation for showing notifications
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

export default Products;