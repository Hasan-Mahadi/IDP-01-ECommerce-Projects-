class Auth {
    constructor(app) {
        this.app = app;
    }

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
            
            const response = await this.app.apiCall('auth/login', {
                method: 'POST',
                body: JSON.stringify(credentials)
            });

            localStorage.setItem('authToken', response.token);
            localStorage.setItem('userData', JSON.stringify(response.user));
            
            this.app.currentUser = response.user;
            this.app.updateNavigation(true);
            this.app.showPage('landingPage');
            this.app.showNotification('Login successful!');
            
            form.reset();
        } catch (error) {
            errorElement.textContent = error.message;
        }
    }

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
            
            const response = await this.app.apiCall('auth/register', {
                method: 'POST',
                body: JSON.stringify(userData)
            });

            this.app.showNotification('Registration successful! Please login.');
            this.app.showPage('loginPage');
            form.reset();
        } catch (error) {
            errorElement.textContent = error.message;
        }
    }

    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        this.app.currentUser = null;
        this.app.updateNavigation(false);
        this.app.showPage('landingPage');
        this.app.showNotification('Logged out successfully');
    }
}

export default Auth;