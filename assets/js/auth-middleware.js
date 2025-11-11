// Auth Middleware for protected routes
class AuthMiddleware {
    static checkAuth(requiredRole = 'user') {
        return (req, res, next) => {
            // In a real app, this would check the session/token
            const currentUser = JSON.parse(localStorage.getItem('shopwave_currentUser'));
            
            if (!currentUser) {
                // Redirect to login or show access denied
                if (window.location.pathname !== '/login.html') {
                    window.location.href = 'login.html';
                }
                return;
            }

            // Check user role if needed
            if (requiredRole === 'admin' && currentUser.role !== 'admin') {
                // Show access denied
                alert('You do not have permission to access this page');
                window.location.href = 'index.html';
                return;
            }

            // User is authenticated and authorized
            return true;
        };
    }

    // Check if user is logged in
    static isAuthenticated() {
        return !!localStorage.getItem('shopwave_currentUser');
    }

    // Get current user
    static getCurrentUser() {
        return JSON.parse(localStorage.getItem('shopwave_currentUser') || 'null');
    }

    // Check if user has role
    static hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    }

    // Protect routes that require authentication
    static protectRoute(requiredRole = 'user') {
        return (req, res, next) => {
            const isAuthorized = this.checkAuth(requiredRole);
            if (isAuthorized) {
                next();
            }
        };
    }
}

// Export for use in other files
window.AuthMiddleware = AuthMiddleware;
