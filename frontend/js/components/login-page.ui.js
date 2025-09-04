// Login Page Component
class LoginPage {
    constructor() {
        this.template = this.getTemplate();
        this.initialized = false;
    }

    /**
     * Get the HTML template for the login page
     * @returns {string} - HTML template
     */
    getTemplate() {
        return /*html*/ `
            <div class="login-container">
                <div class="login-card">
                    <div class="login-header">
                        <i class="fas fa-warehouse"></i>
                        <h1>COPAPI</h1>
                        <p>Sistema de Control de Inventarios y Logística</p>
                    </div>
                    <form id="loginForm" class="login-form">
                        <div class="form-group">
                            <label for="username">Usuario</label>
                            <input type="text" id="username" name="username" autocomplete="username" required>
                        </div>
                        <div class="form-group">
                            <label for="password">Contraseña</label>
                            <input type="password" id="password" name="password" autocomplete="current-password" required>
                        </div>
                        <button type="submit" id="loginButton" class="btn btn-primary">
                            <span id="loginButtonText">
                                <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
                            </span>
                            <span id="loginSpinner" style="display: none;">
                                <i class="fas fa-spinner fa-spin"></i> Procesando...
                            </span>
                        </button>
                    </form>
                    <div id="loginError" class="error-message" style="display: none;"></div>
                </div>
            </div>
        `;
    }

    /**
     * Render the login page
     * @param {string} targetSelector - CSS selector for target container
     */
    render(targetSelector) {
        const target = document.querySelector(targetSelector);
        if (!target) {
            console.error('Target container not found:', targetSelector);
            return false;
        }

        target.innerHTML = this.template;
        console.log('Login page rendered in:', targetSelector);
        return true;
    }

    /**
     * Initialize event listeners for the login page
     */
    initializeEventListeners() {
        if (this.initialized) {
            console.log('Login page already initialized');
            return;
        }

        const loginForm = document.getElementById('loginForm');
        const loginButton = document.getElementById('loginButton');
        const loginError = document.getElementById('loginError');

        if (loginForm && !loginForm.hasAttribute('data-initialized')) {
            loginForm.setAttribute('data-initialized', 'true');
            
            loginForm.addEventListener('submit', this.handleLoginSubmit.bind(this));
            console.log('Login form event listener attached');
        }

        this.initialized = true;
    }

    /**
     * Handle login form submission
     * @param {Event} event - Form submit event
     */
    async handleLoginSubmit(event) {
        event.preventDefault();
        
        const loginForm = document.getElementById('loginForm');
        const loginButton = document.getElementById('loginButton');
        const loginError = document.getElementById('loginError');

        const username = loginForm.username.value;
        const password = loginForm.password.value;

        // Show loading state
        this.showLoading(loginButton);
        loginError.style.display = 'none';

        try {
            // Dynamically import auth manager to avoid circular dependency
            const authModule = await import('../auth/auth.js');
            if (authModule.authManager) {
                const result = await authModule.authManager.login(username, password);

                if (result.success) {
                    // Dynamically import UI manager
                    const uiModule = await import('../core/ui.js');
                    if (uiModule.uiManager) {
                        await uiModule.uiManager.showMainApp();
                        uiModule.uiManager.showToast('Inicio de sesión exitoso', 'success');
                    }
                } else {
                    loginError.textContent = result.message;
                    loginError.style.display = 'block';
                }
            } else {
                throw new Error('AuthManager not found');
            }
        } catch (error) {
            console.error('Login error:', error);
            loginError.textContent = 'Error de conexión. Inténtalo de nuevo.';
            loginError.style.display = 'block';
        } finally {
            this.hideLoading(loginButton);
        }
    }

    /**
     * Show loading state on login button
     * @param {HTMLElement} button - Login button element
     */
    showLoading(button) {
        const buttonText = document.getElementById('loginButtonText');
        const buttonSpinner = document.getElementById('loginSpinner');
        
        if (buttonText) buttonText.style.display = 'none';
        if (buttonSpinner) buttonSpinner.style.display = 'inline';
        button.disabled = true;
    }

    /**
     * Hide loading state on login button
     * @param {HTMLElement} button - Login button element
     */
    hideLoading(button) {
        const buttonText = document.getElementById('loginButtonText');
        const buttonSpinner = document.getElementById('loginSpinner');
        
        if (buttonText) buttonText.style.display = 'inline';
        if (buttonSpinner) buttonSpinner.style.display = 'none';
        button.disabled = false;
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        const loginError = document.getElementById('loginError');
        if (loginError) {
            loginError.textContent = message;
            loginError.style.display = 'block';
        }
    }

    /**
     * Hide error message
     */
    hideError() {
        const loginError = document.getElementById('loginError');
        if (loginError) {
            loginError.style.display = 'none';
        }
    }

    /**
     * Reset the login form
     */
    reset() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.reset();
        }
        this.hideError();
    }

    /**
     * Clean up the login page
     */
    destroy() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.removeEventListener('submit', this.handleLoginSubmit);
        }
        this.initialized = false;
        console.log('Login page destroyed');
    }
}

// Export singleton instance
const loginPage = new LoginPage();
window.loginPage = loginPage; // For vanilla JS compatibility
export { loginPage, LoginPage };