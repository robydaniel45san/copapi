// Módulo de autenticación con sesiones (autenticación deshabilitada)
import { authRequests } from './auth.requests.js'; // Import authRequests
import { uiManager } from '../core/ui.js'; // Import uiManager

// Helper function to add auth header to requests
export function addAuthHeader(headers = {}) {
    const token = localStorage.getItem('copapi_auth_token') || 'dev-token';
    return {
        ...headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.STORAGE_KEYS = {
            USER_DATA: 'copapi_user_data',
            SESSION_TIMESTAMP: 'copapi_session_timestamp',
            SESSION_EXPIRY: 'copapi_session_expiry', // 24 hours
            AUTH_TOKEN: 'copapi_auth_token' // Add auth token storage
        };
        // No call to initialize here, it will be called by app.js
    }

    async initialize() {
        try {
            console.log('Inicializando autenticación...');
            
            // First, check localStorage for existing session
            const storedSession = this.getStoredSession();
            console.log('Sesión almacenada encontrada:', storedSession);
            
            if (storedSession) {
                if (this.isSessionValid(storedSession)) {
                    console.log('Sesión válida, restaurando usuario:', storedSession.user);
                    this.currentUser = storedSession.user;
                    this.updateUI(this.currentUser);
                    return true;
                } else {
                    console.log('Sesión expirada, limpiando...');
                    // Session expired, clear it
                    this.clearSession();
                }
            }

            // If no valid stored session, check with backend using stored token
            const token = localStorage.getItem(this.STORAGE_KEYS.AUTH_TOKEN);
            console.log('Token encontrado:', token);
            
            if (token) {
                try {
                    const response = await authRequests.getCurrentUserSimple();
                    console.log('Respuesta del servidor:', response);
                    if (response.success && response.user) {
                        this.currentUser = response.user;
                        this.saveSession(this.currentUser);
                        this.updateUI(this.currentUser);
                        return true;
                    }
                } catch (error) {
                    console.log('Token validation failed, clearing session:', error);
                }
            }

            console.log('No hay sesión válida, mostrando login');
            this.clearSession();
            return false;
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
                // Store auth token for API calls
                localStorage.setItem(this.STORAGE_KEYS.AUTH_TOKEN, 'dev-token');
                this.saveSession(this.currentUser);
                this.updateUI(this.currentUser);
                
                // Debug: Verificar que se guardaron los datos
                console.log('Sesión guardada:', {
                    user: this.currentUser,
                    token: localStorage.getItem(this.STORAGE_KEYS.AUTH_TOKEN),
                    sessionData: this.getStoredSession()
                });
                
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
            await uiManager.showLoginScreen(); // Show login screen after logout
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

    async updateUI(user) {
        console.log('Actualizando UI con usuario:', user);
        
        try {
            // Import component manager to get current active component
            const { componentManager } = await import('../core/component-manager.js');
            const currentPage = componentManager.getCurrentPage();
            
            if (currentPage === 'mainApp') {
                // Update main app user info
                const mainAppInstance = componentManager.getComponentInstance('mainApp');
                if (mainAppInstance && typeof mainAppInstance.updateUserInfo === 'function') {
                    mainAppInstance.updateUserInfo(user);
                    console.log('User info updated in main app component');
                }
            } else if (currentPage === 'loginPage') {
                // Update login page user info (if needed)
                const loginInstance = componentManager.getComponentInstance('loginPage');
                if (loginInstance && typeof loginInstance.updateUserInfo === 'function') {
                    loginInstance.updateUserInfo(user);
                    console.log('User info updated in login component');
                }
            } else {
                // Fallback to direct DOM manipulation
                const usernameDisplay = document.getElementById('usernameDisplay');
                if (usernameDisplay) {
                    usernameDisplay.textContent = user.nombre_completo || user.username;
                    console.log('Username display actualizado:', usernameDisplay.textContent);
                } else {
                    console.log('Username display no encontrado en updateUI');
                }
            }
        } catch (error) {
            console.error('Error updating UI:', error);
            // Fallback to direct DOM manipulation
            const usernameDisplay = document.getElementById('usernameDisplay');
            if (usernameDisplay) {
                usernameDisplay.textContent = user.nombre_completo || user.username;
            }
        }
    }

    clearSession() {
        console.log('Limpiando sesión');
        this.currentUser = null;
        // Clear localStorage
        localStorage.removeItem(this.STORAGE_KEYS.USER_DATA);
        localStorage.removeItem(this.STORAGE_KEYS.SESSION_TIMESTAMP);
        localStorage.removeItem(this.STORAGE_KEYS.SESSION_EXPIRY);
        localStorage.removeItem(this.STORAGE_KEYS.AUTH_TOKEN);
        
        console.log('LocalStorage después de limpiar:', {
            userData: localStorage.getItem(this.STORAGE_KEYS.USER_DATA),
            token: localStorage.getItem(this.STORAGE_KEYS.AUTH_TOKEN)
        });
        
        // Update UI
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = 'Invitado';
            console.log('Username display restablecido a Invitado');
        }
    }

    // New methods for localStorage management
    saveSession(user) {
        const now = new Date();
        const expiryTime = new Date(now.getTime() + (24 * 60 * 60 * 1000)); // 24 hours from now
        
        localStorage.setItem(this.STORAGE_KEYS.USER_DATA, JSON.stringify(user));
        localStorage.setItem(this.STORAGE_KEYS.SESSION_TIMESTAMP, now.getTime().toString());
        localStorage.setItem(this.STORAGE_KEYS.SESSION_EXPIRY, expiryTime.getTime().toString());
        
        console.log('Sesión guardada en localStorage:', {
            userData: localStorage.getItem(this.STORAGE_KEYS.USER_DATA),
            timestamp: localStorage.getItem(this.STORAGE_KEYS.SESSION_TIMESTAMP),
            expiry: localStorage.getItem(this.STORAGE_KEYS.SESSION_EXPIRY),
            token: localStorage.getItem(this.STORAGE_KEYS.AUTH_TOKEN)
        });
    }

    getStoredSession() {
        const userData = localStorage.getItem(this.STORAGE_KEYS.USER_DATA);
        const timestamp = localStorage.getItem(this.STORAGE_KEYS.SESSION_TIMESTAMP);
        const expiry = localStorage.getItem(this.STORAGE_KEYS.SESSION_EXPIRY);
        
        console.log('Obteniendo sesión almacenada:', {
            userData: userData,
            timestamp: timestamp,
            expiry: expiry
        });
        
        if (!userData || !timestamp || !expiry) {
            console.log('Faltan datos de sesión en localStorage');
            return null;
        }
        
        try {
            const session = {
                user: JSON.parse(userData),
                timestamp: parseInt(timestamp),
                expiry: parseInt(expiry)
            };
            console.log('Sesión parseada:', session);
            return session;
        } catch (error) {
            console.error('Error parsing stored session:', error);
            return null;
        }
    }

    isSessionValid(storedSession) {
        const now = new Date().getTime();
        return storedSession.expiry > now;
    }
}

export const authManager = new AuthManager();

// Event listeners are now handled by the UI manager dynamically
// when components are loaded to avoid duplicate event binding