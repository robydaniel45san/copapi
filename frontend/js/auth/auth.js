// Módulo de autenticación con sesiones (autenticación deshabilitada)
import { authRequests } from './auth.requests.js'; // Import authRequests
import { uiManager } from '../core/ui.js'; // Import uiManager

class AuthManager {
    constructor() {
        this.currentUser = null;
        // No call to initialize here, it will be called by app.js
    }

    async initialize() {
        try {
            const response = await authRequests.getCurrentUser();
            if (response.success && response.user) {
                this.currentUser = response.user;
                this.updateUI(this.currentUser);
                return true;
            } else {
                this.clearSession();
                return false;
            }
        } catch (error) {
            console.error('Error initializing auth:', error);
            this.clearSession();
            return false;
        }
    }

    async login(username, password) {
        try {
            const response = await authRequests.login(username, password);
            if (response.success) {
                this.currentUser = response.user;
                this.updateUI(this.currentUser);
                return { success: true, user: this.currentUser };
            } else {
                this.clearSession();
                return { success: false, message: response.message || 'Credenciales inválidas' };
            }
        } catch (error) {
            console.error('Login failed:', error);
            this.clearSession();
            return { success: false, message: 'Error de conexión. Inténtalo de nuevo.' };
        }
    }

    async logout() {
        try {
            await authRequests.logout();
            this.clearSession();
            uiManager.showLoginScreen(); // Show login screen after logout
        } catch (error) {
            console.error('Logout failed:', error);
            uiManager.showToast('Error al cerrar sesión', 'error');
        }
    }

    async getCurrentUser() {
        return this.currentUser;
    }

    async isAuthenticated() {
        return this.currentUser !== null;
    }

    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'Administrador';
    }

    updateUI(user) {
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = user.nombre_completo || user.username;
        }
        // Potentially update other UI elements based on user role
    }

    clearSession() {
        this.currentUser = null;
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = 'Invitado';
        }
        // Clear any stored tokens or session data (e.g., localStorage.removeItem('token'))
    }
}

export const authManager = new AuthManager();

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginButton = document.getElementById('loginButton');
    const loginButtonText = document.getElementById('loginButtonText');
    const loginSpinner = document.getElementById('loginSpinner');
    const loginError = document.getElementById('loginError');

    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            
            const username = loginForm.username.value;
            const password = loginForm.password.value;

            uiManager.showLoading(loginButton); // Show loading on button
            loginError.style.display = 'none';

            try {
                const result = await authManager.login(username, password);

                if (result.success) {
                    uiManager.showMainApp(); // Show main app
                    uiManager.showToast('Inicio de sesión exitoso', 'success');
                } else {
                    loginError.textContent = result.message;
                    loginError.style.display = 'block';
                }
            } catch (error) {
                loginError.textContent = 'Error de conexión. Inténtalo de nuevo.';
                loginError.style.display = 'block';
            } finally {
                uiManager.hideLoading(loginButton); // Hide loading on button
            }
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await authManager.logout();
            uiManager.showToast('Sesión cerrada', 'info');
        });
    }
});