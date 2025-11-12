// import Auth from './auth.js';
// import Dashboard from './dashboard.js';
// import Products from './products.js';

// class App {
//     constructor() {
//         this.auth = new Auth(this);
//         this.dashboard = new Dashboard(this);
//         this.products = new Products(this);
//         this.currentUser = null;
//         this.apiBase = 'http://localhost:3000';
        
//         this.init();
//     }

//     init() {
//         this.setupEventListeners();
//         this.checkAuthStatus();
//         this.loadFeaturedProducts();
//     }

//     setupEventListeners() {
//         // Navigation
//         document.getElementById('loginLink').addEventListener('click', (e) => {
//             e.preventDefault();
//             this.showPage('loginPage');
//         });

//         document.getElementById('registerLink').addEventListener('click', (e) => {
//             e.preventDefault();
//             this.showPage('registerPage');
//         });

//         document.getElementById('dashboardLink').addEventListener('click', (e) => {
//             e.preventDefault();
//             this.showDashboard();
//         });

//         document.getElementById('logoutLink').addEventListener('click', (e) => {
//             e.preventDefault();
//             this.auth.logout();
//         });

//         // Forms
//         document.getElementById('loginForm').addEventListener('submit', (e) => {
//             e.preventDefault();
//             this.auth.login();
//         });

//         document.getElementById('registerForm').addEventListener('submit', (e) => {
//             e.preventDefault();
//             this.auth.register();
//         });
//     }

//     showPage(pageId) {
//         document.querySelectorAll('.page').forEach(page => {
//             page.classList.remove('active');
//         });
//         document.getElementById(pageId).classList.add('active');
//     }

//     showDashboard() {
//         this.showPage('landingPage');
//         this.dashboard.load();
//     }

//     checkAuthStatus() {
//         const token = localStorage.getItem('authToken');
//         const userData = localStorage.getItem('userData');
        
//         if (token && userData) {
//             this.currentUser = JSON.parse(userData);
//             this.updateNavigation(true);
//         } else {
//             this.updateNavigation(false);
//         }
//     }

//     updateNavigation(isLoggedIn) {
//         const loginLink = document.getElementById('loginLink');
//         const registerLink = document.getElementById('registerLink');
//         const dashboardLink = document.getElementById('dashboardLink');
//         const logoutLink = document.getElementById('logoutLink');

//         if (isLoggedIn) {
//             loginLink.style.display = 'none';
//             registerLink.style.display = 'none';
//             dashboardLink.style.display = 'block';
//             logoutLink.style.display = 'block';
//             dashboardLink.textContent = `${this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1)} Dashboard`;
//         } else {
//             loginLink.style.display = 'block';
//             registerLink.style.display = 'block';
//             dashboardLink.style.display = 'none';
//             logoutLink.style.display = 'none';
//         }
//     }

//     async loadFeaturedProducts() {
//         try {
//             const response = await fetch(`${this.apiBase}/products`);
//             const data = await response.json();
            
//             if (data.products) {
//                 this.displayFeaturedProducts(data.products.slice(0, 4));
//             }
//         } catch (error) {
//             console.error('Error loading featured products:', error);
//         }
//     }

//     displayFeaturedProducts(products) {
//         const container = document.getElementById('featuredProducts');
        
//         if (products.length === 0) {
//             container.innerHTML = '<p>No products available</p>';
//             return;
//         }

//         container.innerHTML = products.map(product => `
//             <div class="product-card">
//                 <div class="product-image">
//                     ${product.IMAGE_URL ? 
//                         `<img src="${product.IMAGE_URL}" alt="${product.NAME}" style="max-width: 100%; max-height: 100%;">` : 
//                         'No Image'
//                     }
//                 </div>
//                 <div class="product-name">${product.NAME}</div>
//                 <div class="product-price">$${product.PRICE}</div>
//                 <div class="product-category">${product.CATEGORY}</div>
//                 <div class="product-stock">${product.STOCK_QUANTITY} in stock</div>
//             </div>
//         `).join('');
//     }

//     async apiCall(endpoint, options = {}) {
//         const token = localStorage.getItem('authToken');
//         const defaultOptions = {
//             headers: {
//                 'Content-Type': 'application/json',
//             }
//         };

//         if (token) {
//             defaultOptions.headers.Authorization = `Bearer ${token}`;
//         }

//         const finalOptions = {
//             ...defaultOptions,
//             ...options,
//             headers: {
//                 ...defaultOptions.headers,
//                 ...options.headers
//             }
//         };

//         try {
//             const response = await fetch(`${this.apiBase}/${endpoint}`, finalOptions);
//             const data = await response.json();
            
//             if (!response.ok) {
//                 throw new Error(data.error || 'API call failed');
//             }
            
//             return data;
//         } catch (error) {
//             console.error('API call error:', error);
//             throw error;
//         }
//     }

//     showNotification(message, type = 'success') {
//         const notification = document.createElement('div');
//         notification.className = `notification ${type}`;
//         notification.textContent = message;
//         notification.style.cssText = `
//             position: fixed;
//             top: 20px;
//             right: 20px;
//             padding: 1rem 1.5rem;
//             background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
//             color: white;
//             border-radius: 4px;
//             z-index: 1000;
//             box-shadow: 0 2px 10px rgba(0,0,0,0.1);
//         `;
        
//         document.body.appendChild(notification);
        
//         setTimeout(() => {
//             notification.remove();
//         }, 3000);
//     }
// }

// // Initialize app when DOM is loaded
// document.addEventListener('DOMContentLoaded', () => {
//     window.app = new App();
// });


// Global app instance
window.app = {
    currentUser: null,
    apiBase: 'http://localhost:3000',
    
    init: function() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.loadFeaturedProducts();
        console.log('E-Commerce App initialized');
    },
    
    setupEventListeners: function() {
        // Navigation
        document.getElementById('loginLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('loginPage');
        });
        
        document.getElementById('registerLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('registerPage');
        });
        
        document.getElementById('dashboardLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.showDashboard();
        });
        
        document.getElementById('logoutLink').addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
        
        // Forms
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });
        
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.register();
        });
    },
    
    showPage: function(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');
    },
    
    showDashboard: function() {
        const user = this.getCurrentUser();
        if (!user) {
            this.showNotification('Please login first', 'error');
            this.showPage('loginPage');
            return;
        }
        
        switch(user.role) {
            case 'admin':
                window.location.href = 'pages/admin-dashboard.html';
                break;
            case 'seller':
                window.location.href = 'pages/seller-dashboard.html';
                break;
            case 'service':
                window.location.href = 'pages/service-dashboard.html';
                break;
            default:
                window.location.href = 'pages/customer-dashboard.html';
        }
    },
    
    checkAuthStatus: function() {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');
        
        if (token && userData) {
            this.currentUser = JSON.parse(userData);
            this.updateNavigation(true);
        } else {
            this.updateNavigation(false);
        }
    },
    
    updateNavigation: function(isLoggedIn) {
        const loginLink = document.getElementById('loginLink');
        const registerLink = document.getElementById('registerLink');
        const dashboardLink = document.getElementById('dashboardLink');
        const logoutLink = document.getElementById('logoutLink');
        
        if (isLoggedIn) {
            loginLink.style.display = 'none';
            registerLink.style.display = 'none';
            dashboardLink.style.display = 'block';
            logoutLink.style.display = 'block';
            dashboardLink.textContent = `${this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1)} Dashboard`;
        } else {
            loginLink.style.display = 'block';
            registerLink.style.display = 'block';
            dashboardLink.style.display = 'none';
            logoutLink.style.display = 'none';
        }
    },
    
    async loadFeaturedProducts() {
        try {
            const response = await fetch(`${this.apiBase}/products`);
            const data = await response.json();
            
            if (data.products) {
                this.displayFeaturedProducts(data.products.slice(0, 30));
            }
        } catch (error) {
            console.error('Error loading featured products:', error);
            document.getElementById('featuredProducts').innerHTML = '<p>Error loading products. Make sure backend is running on port 3000.</p>';
        }
    },
    
    // displayFeaturedProducts: function(products) {
    //     const container = document.getElementById('featuredProducts');
        
    //     if (products.length === 0) {
    //         container.innerHTML = '<p>No products available</p>';
    //         return;
    //     }
        
    //     container.innerHTML = products.map(product => `
    //         <div class="product-card">
    //             <div class="product-image">
    //                 ${product.IMAGE_URL ? 
    //                     `<img src="${product.IMAGE_URL}" alt="${product.NAME}" style="width: 100%; height: 150px; object-fit: cover;">` : 
    //                     '<div style="width: 100%; height: 150px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; color: #666;">No Image</div>'
    //                 }
    //             </div>
    //             <div class="product-name">${product.NAME}</div>
    //             <div class="product-price">$${product.PRICE}</div>
    //             <div class="product-category">${product.CATEGORY || 'Uncategorized'}</div>
    //             <div class="product-stock">${product.STOCK_QUANTITY} in stock</div>
    //             <button class="btn btn-primary" onclick="app.showPage('loginPage')">Login to Purchase</button>
    //         </div>
    //     `).join('');
    // },
    


    displayFeaturedProducts: function(products) {
    const container = document.getElementById('featuredProducts');
    
    if (products.length === 0) {
        container.innerHTML = '<p>No products available</p>';
        return;
    }
    
    container.innerHTML = products.map(product => {
        // Default image যদি না থাকে
        const imageUrl = product.IMAGE_URL || this.getDefaultImage(product.CATEGORY);
        const imageAlt = product.NAME || 'Product Image';
        
        return `
            <div class="product-card">
                <div class="product-image">
                    <img src="${imageUrl}" alt="${imageAlt}" 
                         onerror="this.src='https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop'"
                         style="width: 100%; height: 200px; object-fit: cover;">
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.NAME}</h3>
                    <div class="product-price">$${product.PRICE}</div>
                    <div class="product-category">${product.CATEGORY || 'Uncategorized'}</div>
                    <div class="product-stock">${product.STOCK_QUANTITY} in stock</div>
                    <button class="btn btn-primary" onclick="app.showPage('loginPage')">
                        Login to Purchase
                    </button>
                </div>
            </div>
        `;
    }).join('');
},

getDefaultImage: function(category) {
    const defaultImages = {
        'Electronics': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop',
        'Furniture': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
        'Books': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=300&fit=crop',
        'default': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop'
    };
    
    return defaultImages[category] || defaultImages['default'];
},



    async login() {
        const form = document.getElementById('loginForm');
        const errorElement = document.getElementById('loginError');
        const formData = new FormData(form);
        
        const credentials = {
            username: formData.get('username'),
            password: formData.get('password')
        };
        
        try {
            errorElement.textContent = '';
            errorElement.className = 'error-message';
            
            const response = await fetch(`${this.apiBase}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }
            
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            
            this.currentUser = data.user;
            this.updateNavigation(true);
            this.showNotification('Login successful! Redirecting...', 'success');
            
            form.reset();
            
            // Redirect to dashboard after short delay
            setTimeout(() => {
                this.showDashboard();
            }, 1000);
            
        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.className = 'error-message active';
        }
    },
    
    async register() {
        const form = document.getElementById('registerForm');
        const errorElement = document.getElementById('registerError');
        const formData = new FormData(form);
        
        const userData = {
            username: formData.get('username'),
            email: formData.get('email'),
            password: formData.get('password'),
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            role: formData.get('role')
        };
        
        try {
            errorElement.textContent = '';
            errorElement.className = 'error-message';
            
            const response = await fetch(`${this.apiBase}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }
            
            this.showNotification('Registration successful! Please login.', 'success');
            this.showPage('loginPage');
            form.reset();
            
        } catch (error) {
            errorElement.textContent = error.message;
            errorElement.className = 'error-message active';
        }
    },
    
    logout: function() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        this.currentUser = null;
        this.updateNavigation(false);
        this.showPage('landingPage');
        this.showNotification('Logged out successfully', 'success');
    },
    
    getCurrentUser: function() {
        return JSON.parse(localStorage.getItem('userData') || 'null');
    },
    
    async apiCall(endpoint, options = {}) {
        const token = localStorage.getItem('authToken');
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            }
        };
        
        if (token) {
            defaultOptions.headers.Authorization = `Bearer ${token}`;
        }
        
        const finalOptions = {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        };
        
        try {
            const response = await fetch(`${this.apiBase}/${endpoint}`, finalOptions);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || 'API call failed');
            }
            
            return data;
        } catch (error) {
            console.error('API call error:', error);
            throw error;
        }
    },
    
    showNotification: function(message, type = 'success') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());
        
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
};


// Scroll Animation Observer
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                
                // Stagger children animations
                if (entry.target.classList.contains('stagger-animate')) {
                    const children = entry.target.children;
                    Array.from(children).forEach((child, index) => {
                        child.style.animationDelay = `${0.1 * (index + 1)}s`;
                    });
                }
            }
        });
    }, observerOptions);

    // Observe all scroll-animate elements
    document.querySelectorAll('.scroll-animate').forEach(el => {
        observer.observe(el);
    });

    // Observe section headers
    document.querySelectorAll('.section-header').forEach(el => {
        observer.observe(el);
    });

    // Observe feature cards
    document.querySelectorAll('.feature-card').forEach(el => {
        observer.observe(el);
    });

    // Observe product cards
    document.querySelectorAll('.product-card').forEach(el => {
        observer.observe(el);
    });
}

// Enhanced loading animation for products
function enhanceProductLoading() {
    const featuredProducts = document.getElementById('featuredProducts');
    if (featuredProducts) {
        featuredProducts.innerHTML = `
            <div class="loading-products stagger-animate">
                ${Array(4).fill(0).map((_, i) => `
                    <div class="product-card-skeleton">
                        <div class="skeleton-image"></div>
                        <div class="skeleton-text"></div>
                        <div class="skeleton-text short"></div>
                        <div class="skeleton-button"></div>
                    </div>
                `).join('')}
            </div>
        `;
    }
}

// Add skeleton loading styles
const skeletonStyles = `
    .loading-products {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 2rem;
        width: 100%;
    }
    
    .product-card-skeleton {
        background: white;
        padding: 1rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        animation: pulse 1.5s ease-in-out infinite;
    }
    
    .skeleton-image {
        width: 100%;
        height: 200px;
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
        border-radius: 8px;
        margin-bottom: 1rem;
    }
    
    .skeleton-text {
        height: 20px;
        background: #f0f0f0;
        border-radius: 4px;
        margin-bottom: 0.5rem;
        animation: loading 1.5s infinite 0.2s;
    }
    
    .skeleton-text.short {
        width: 60%;
    }
    
    .skeleton-button {
        height: 40px;
        background: #f0f0f0;
        border-radius: 20px;
        margin-top: 1rem;
        animation: loading 1.5s infinite 0.4s;
    }
    
    @keyframes loading {
        0% {
            background-position: -200% 0;
        }
        100% {
            background-position: 200% 0;
        }
    }
`;

// Initialize all animations when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    // Add skeleton styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = skeletonStyles;
    document.head.appendChild(styleSheet);
    
    // Initialize scroll animations
    initScrollAnimations();
    
    // Enhance product loading
    enhanceProductLoading();
    
    // Add animation classes to existing elements
    setTimeout(() => {
        // Add scroll-animate class to sections
        document.querySelectorAll('.features-section, .products-preview, .upcoming-section, .reviews-section, .about-section')
            .forEach(section => {
                section.classList.add('scroll-animate');
            });
        
        // Add stagger-animate to feature cards container
        document.querySelector('.features').classList.add('stagger-animate');
        
        // Add animation to navbar
        document.querySelector('.navbar').classList.add('animate-fade-in-down');
        
        // Add animation to footer
        document.querySelector('.footer').classList.add('animate-fade-in-up');
        
    }, 100);
});

// Enhanced notification function with animation
function showNotificationForm(productName) {
    const modal = document.getElementById('notificationModal');
    document.getElementById('productName').textContent = productName;
    modal.style.display = 'block';
    modal.classList.add('animate-scale-in');
}

function closeNotificationModal() {
    const modal = document.getElementById('notificationModal');
    modal.classList.remove('animate-scale-in');
    modal.classList.add('animate-fade-out');
    setTimeout(() => {
        modal.style.display = 'none';
        modal.classList.remove('animate-fade-out');
    }, 300);
}

// Add fade out animation
const fadeOutStyles = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.8);
        }
    }
    
    .animate-fade-out {
        animation: fadeOut 0.3s ease-out forwards;
    }
`;

// Add fade out styles
const fadeOutStyleSheet = document.createElement('style');
fadeOutStyleSheet.textContent = fadeOutStyles;
document.head.appendChild(fadeOutStyleSheet);



// Demo account filler function
window.fillDemoLogin = function(username, password) {
    document.getElementById('loginUsername').value = username;
    document.getElementById('loginPassword').value = password;
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.app.init();
});