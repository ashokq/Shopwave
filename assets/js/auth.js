// User authentication functionality
class Auth {
    // Default user roles
    static ROLES = {
        GUEST: 'guest',
        USER: 'user',
        ADMIN: 'admin'
    };

    // Protected routes configuration
    static PROTECTED_ROUTES = {
        '/profile': [this.ROLES.USER, this.ROLES.ADMIN],
        '/orders': [this.ROLES.USER, this.ROLES.ADMIN],
        '/admin': [this.ROLES.ADMIN]
    };
    constructor() {
        this.users = JSON.parse(localStorage.getItem('shopwave_users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('shopwave_currentUser')) || null;
        this.authToken = localStorage.getItem('shopwave_auth_token');
        this.tokenExpiry = localStorage.getItem('shopwave_token_expiry');
        
        // Initialize default admin user if no users exist
        this.initializeDefaultAdmin();
        
        // Check token expiry
        this.checkTokenExpiry();
        
        this.initAuthModals();
        this.bindEvents();
        this.updateAuthUI();
        
        // Protect routes
        this.protectRoutes();
    }
    
    // Initialize default admin user if no users exist
    initializeDefaultAdmin() {
        if (this.users.length === 0) {
            const adminUser = {
                id: 'admin_' + Date.now(),
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@shopwave.com',
                password: this.hashPassword('admin123'),
                role: Auth.ROLES.ADMIN,
                createdAt: new Date().toISOString()
            };
            this.users.push(adminUser);
            localStorage.setItem('shopwave_users', JSON.stringify(this.users));
        }
    }
    
    // Check if auth token is expired
    checkTokenExpiry() {
        if (this.tokenExpiry && new Date(this.tokenExpiry) < new Date()) {
            this.logout();
            return true;
        }
        return false;
    }
    
    // Generate JWT token (simplified for client-side)
    generateToken(user) {
        // In a real app, this would be done on the server
        const header = {
            alg: 'HS256',
            typ: 'JWT'
        };
        
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
        };
        
        // In a real app, this would be signed with a secret key
        return btoa(JSON.stringify(header)) + '.' + 
               btoa(JSON.stringify(payload)) + '.' + 
               'signature';
    }
    
    // Protect routes based on user role
    protectRoutes() {
        const currentPath = window.location.pathname;
        const route = Object.keys(Auth.PROTECTED_ROUTES).find(route => 
            currentPath.endsWith(route)
        );
        
        if (route) {
            const allowedRoles = Auth.PROTECTED_ROUTES[route];
            const hasAccess = this.currentUser && 
                             allowedRoles.includes(this.currentUser.role);
            
            if (!hasAccess) {
                // Redirect to login or show access denied
                if (!this.currentUser) {
                    window.location.href = 'login.html?redirect=' + encodeURIComponent(currentPath);
                } else {
                    window.location.href = '403.html';
                }
            }
        }
    }

    // Initialize authentication modals
    initAuthModals() {
        // Create login modal if it doesn't exist
        if (!document.getElementById('loginModal')) {
            const loginModal = document.createElement('div');
            loginModal.id = 'loginModal';
            loginModal.className = 'modal fade';
            loginModal.innerHTML = `
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Login to Your Account</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="loginForm">
                                <div class="mb-3">
                                    <label for="loginEmail" class="form-label">Email address</label>
                                    <input type="email" class="form-control" id="loginEmail" required>
                                </div>
                                <div class="mb-3">
                                    <label for="loginPassword" class="form-label">Password</label>
                                    <div class="input-group">
                                        <input type="password" class="form-control" id="loginPassword" required>
                                        <button class="btn btn-outline-secondary toggle-password" type="button">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <div class="form-check">
                                        <input type="checkbox" class="form-check-input" id="rememberMe">
                                        <label class="form-check-label" for="rememberMe">Remember me</label>
                                    </div>
                                    <a href="#" class="text-decoration-none" data-bs-toggle="modal" data-bs-target="#forgotPasswordModal">
                                        Forgot password?
                                    </a>
                                </div>
                                <button type="submit" class="btn btn-primary w-100 mb-3">Login</button>
                                <div class="text-center">
                                    <p class="mb-0">Don't have an account? 
                                        <a href="#" class="text-decoration-none" data-bs-toggle="modal" data-bs-target="#signupModal">
                                            Sign up
                                        </a>
                                    </p>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(loginModal);
        }

        // Create signup modal if it doesn't exist
        if (!document.getElementById('signupModal')) {
            const signupModal = document.createElement('div');
            signupModal.id = 'signupModal';
            signupModal.className = 'modal fade';
            signupModal.innerHTML = `
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Create an Account</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <form id="signupForm">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label for="firstName" class="form-label">First Name</label>
                                        <input type="text" class="form-control" id="firstName" required>
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label for="lastName" class="form-label">Last Name</label>
                                        <input type="text" class="form-control" id="lastName" required>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label for="signupEmail" class="form-label">Email address</label>
                                    <input type="email" class="form-control" id="signupEmail" required>
                                    <div class="form-text">We'll never share your email with anyone else.</div>
                                </div>
                                <div class="mb-3">
                                    <label for="signupPassword" class="form-label">Password</label>
                                    <div class="input-group">
                                        <input type="password" class="form-control" id="signupPassword" required>
                                        <button class="btn btn-outline-secondary toggle-password" type="button">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                    <div class="form-text">Password must be at least 6 characters long.</div>
                                </div>
                                <div class="mb-3">
                                    <label for="confirmPassword" class="form-label">Confirm Password</label>
                                    <div class="input-group">
                                        <input type="password" class="form-control" id="confirmPassword" required>
                                        <button class="btn btn-outline-secondary toggle-password" type="button">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="form-check mb-3">
                                    <input class="form-check-input" type="checkbox" id="termsCheck" required>
                                    <label class="form-check-label" for="termsCheck">
                                        I agree to the <a href="#" class="text-decoration-none">Terms & Conditions</a>
                                    </label>
                                </div>
                                <button type="submit" class="btn btn-primary w-100 mb-3">Create Account</button>
                                <div class="text-center">
                                    <p class="mb-0">Already have an account? 
                                        <a href="#" class="text-decoration-none" data-bs-toggle="modal" data-bs-target="#loginModal">
                                            Login
                                        </a>
                                    </p>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(signupModal);
        }
    }

    // Bind event listeners
    bindEvents() {
        // Toggle password visibility
        document.addEventListener('click', (e) => {
            if (e.target.closest('.toggle-password')) {
                const button = e.target.closest('.toggle-password');
                const input = button.previousElementSibling;
                const icon = button.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            }
        });

        // Login form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'loginForm') {
                e.preventDefault();
                this.handleLogin();
            }

            if (e.target.id === 'signupForm') {
                e.preventDefault();
                this.handleSignup();
            }
        });
    }

    // Handle user login
    async handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked;

        // Basic validation
        if (!email || !password) {
            this.showAlert('Please fill in all fields', 'danger');
            return;
        }

        try {
            // In a real app, this would be an API call
            const user = this.users.find(u => u.email === email && u.password === this.hashPassword(password));

            if (user) {
                this.currentUser = {
                    id: user.id,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    role: user.role || Auth.ROLES.USER
                };

                // Generate auth token
                this.authToken = this.generateToken(this.currentUser);
                
                // Set token expiry (24 hours from now)
                const expiryDate = new Date();
                expiryDate.setDate(expiryDate.getDate() + 1);
                this.tokenExpiry = expiryDate.toISOString();

                // Save to localStorage
                localStorage.setItem('shopwave_currentUser', JSON.stringify(this.currentUser));
                localStorage.setItem('shopwave_auth_token', this.authToken);
                localStorage.setItem('shopwave_token_expiry', this.tokenExpiry);
                
                // Update UI
                this.updateAuthUI();
                
                // Close modal if in modal context
                const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
                if (modal) modal.hide();
                
                // Show success message
                this.showAlert('Login successful!', 'success');
                
                // Redirect if there's a redirect parameter
                const urlParams = new URLSearchParams(window.location.search);
                const redirectUrl = urlParams.get('redirect');
                
                if (redirectUrl) {
                    window.location.href = decodeURIComponent(redirectUrl);
                } else if (window.location.pathname.includes('login.html')) {
                    // Only redirect to home if we're on the login page
                    window.location.href = 'index.html';
                }
                
                // Dispatch login event
                window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: this.currentUser }));
                
                return true;
            } else {
                throw new Error('Invalid email or password');
            }
        } catch (error) {
            this.showAlert(error.message || 'Login failed. Please try again.', 'danger');
            return false;
        }
    }

    // Handle user signup
    handleSignup() {
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Validation
        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            this.showAlert('Please fill in all fields', 'danger');
            return;
        }

        if (password !== confirmPassword) {
            this.showAlert('Passwords do not match', 'danger');
            return;
        }

        if (password.length < 6) {
            this.showAlert('Password must be at least 6 characters long', 'danger');
            return;
        }

        // Check if email already exists
        if (this.users.some(user => user.email === email)) {
            this.showAlert('Email already registered', 'danger');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            firstName,
            lastName,
            email,
            password: this.hashPassword(password),
            createdAt: new Date().toISOString()
        };

        // Add to users array and save
        this.users.push(newUser);
        localStorage.setItem('shopwave_users', JSON.stringify(this.users));

        // Auto login
        this.currentUser = {
            id: newUser.id,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            email: newUser.email
        };
        localStorage.setItem('shopwave_currentUser', JSON.stringify(this.currentUser));

        // Update UI
        this.updateAuthUI();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('signupModal'));
        if (modal) modal.hide();
        
        this.showAlert('Account created successfully!', 'success');
    }

    // Logout user
    logout(showMessage = true) {
        this.currentUser = null;
        this.authToken = null;
        this.tokenExpiry = null;
        
        // Clear auth data from localStorage
        localStorage.removeItem('shopwave_currentUser');
        localStorage.removeItem('shopwave_auth_token');
        localStorage.removeItem('shopwave_token_expiry');
        
        // Update UI
        this.updateAuthUI();
        
        // Show logout message if not suppressed
        if (showMessage) {
            this.showAlert('Logged out successfully', 'success');
        }
        
        // Dispatch logout event
        window.dispatchEvent(new CustomEvent('userLoggedOut'));
        
        // Redirect to home if on a protected page
        const currentPath = window.location.pathname;
        const isProtected = Object.keys(Auth.PROTECTED_ROUTES).some(route => 
            currentPath.endsWith(route)
        );
        
        if (isProtected) {
            window.location.href = 'index.html';
        }
        
        return true;
    }

    // Update UI based on authentication state
    updateAuthUI() {
        const authLinks = document.getElementById('authLinks');
        const userDropdown = document.getElementById('userDropdown');
        const mainNav = document.getElementById('mainNav');
        
        if (this.currentUser) {
            // User is logged in
            if (authLinks) {
                const isAdmin = this.currentUser.role === Auth.ROLES.ADMIN;
                authLinks.innerHTML = `
                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle d-flex align-items-center" href="#" id="userDropdownMenu" 
                           role="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <div class="d-flex align-items-center">
                                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(this.currentUser.firstName + ' ' + this.currentUser.lastName)}&background=random" 
                                     class="rounded-circle me-2" width="28" height="28" alt="User">
                                <span class="d-none d-lg-inline">${this.currentUser.firstName}</span>
                            </div>
                        </a>
                        <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdownMenu">
                            <li><h6 class="dropdown-header">Welcome, ${this.currentUser.firstName}!</h6></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item" href="profile.html"><i class="fas fa-user me-2"></i>My Profile</a></li>
                            <li><a class="dropdown-item" href="orders.html"><i class="fas fa-shopping-bag me-2"></i>My Orders</a></li>
                            <li><a class="dropdown-item" href="wishlist.html"><i class="fas fa-heart me-2"></i>Wishlist</a></li>
                            ${isAdmin ? `
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item text-danger" href="admin/"><i class="fas fa-tachometer-alt me-2"></i>Admin Dashboard</a></li>
                            ` : ''}
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item" href="#" id="logoutBtn"><i class="fas fa-sign-out-alt me-2"></i>Logout</a></li>
                        </ul>
                    </li>`;
                
                // Add logout event listener
                const logoutBtn = document.getElementById('logoutBtn');
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.logout();
                    });
                }
            }
            
            // Show admin link in main nav if user is admin
            if (mainNav && this.currentUser.role === Auth.ROLES.ADMIN) {
                const adminLink = mainNav.querySelector('.admin-link');
                if (!adminLink) {
                    const li = document.createElement('li');
                    li.className = 'nav-item';
                    li.innerHTML = `
                        <a class="nav-link" href="admin/">
                            <i class="fas fa-tachometer-alt me-1"></i> Admin
                        </a>`;
                    mainNav.insertBefore(li, mainNav.firstChild);
                }
            }
        } else {
            // User is not logged in
            if (authLinks) {
                authLinks.innerHTML = `
                    <li class="nav-item">
                        <a class="nav-link" href="login.html">
                            <i class="fas fa-sign-in-alt me-1"></i> Login
                        </a>
                    </li>
                    <li class="nav-item d-none d-md-block">
                        <span class="nav-link">|</span>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="register.html">
                            <i class="fas fa-user-plus me-1"></i> Sign Up
                        </a>
                    </li>`;
            }
            
            // Remove admin link if exists
            if (mainNav) {
                const adminLink = mainNav.querySelector('.admin-link');
                if (adminLink) {
                    adminLink.remove();
                }
            }
        }
        
        // Update cart and other UI elements that depend on auth state
        this.updateCartUI();
    }
    
    // Update cart UI based on auth state
    updateCartUI() {
        // If user is logged in, you might want to sync cart with server
        if (this.currentUser) {
            // In a real app, you would fetch the user's cart from the server here
            console.log('User is logged in, syncing cart...');
            // Implement cart sync logic here
        }
    }

    // Simple password hashing (in a real app, use a proper hashing library)
    hashPassword(password) {
        // This is a simple hash for demo purposes only
        // In production, use a proper hashing algorithm like bcrypt
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash.toString();
    }

    // Show alert message
    showAlert(message, type = 'info') {
        // Check if alert container exists, if not create it
        let alertContainer = document.getElementById('alertContainer');
        if (!alertContainer) {
            alertContainer = document.createElement('div');
            alertContainer.id = 'alertContainer';
            alertContainer.style.position = 'fixed';
            alertContainer.style.top = '20px';
            alertContainer.style.right = '20px';
            alertContainer.style.zIndex = '9999';
            alertContainer.style.maxWidth = '350px';
            document.body.appendChild(alertContainer);
        }

        // Create alert element
        const alertEl = document.createElement('div');
        alertEl.className = `alert alert-${type} alert-dismissible fade show`;
        alertEl.role = 'alert';
        alertEl.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        `;

        // Add to container
        alertContainer.appendChild(alertEl);

        // Auto remove after 5 seconds
        setTimeout(() => {
            alertEl.classList.remove('show');
            setTimeout(() => alertEl.remove(), 150);
        }, 5000);
    }
}

// Initialize auth when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.auth = new Auth();
});
