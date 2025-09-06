// Main Application Component
class MainApp {
    constructor() {
        this.template = this.getTemplate();
        this.initialized = false;
        this.currentSection = 'dashboard';
    }

    /**
     * Get the HTML template for the main application
     * @returns {string} - HTML template
     */
    getTemplate() {
        return /*html*/ `
            <!-- Loading Spinner -->
            <div id="loading" class="loading-overlay" style="display: none;">
                <div class="spinner"></div>
            </div>

            <!-- Overlay para móviles -->
            <div id="overlay" class="overlay"></div>
            
            <!-- Header -->
            <header class="header">
                <div class="header-left">
                    <button id="menuToggle" class="menu-toggle" title="Alternar menú" aria-label="Alternar menú de navegación">
                        <i class="fas fa-bars"></i>
                    </button>
                    <h1 class="page-title">Dashboard</h1>
                </div>
                <div class="header-right">
                    <div class="user-info" id="userInfo">
                        <i class="fas fa-user-circle"></i>
                        <span id="usernameDisplay">Usuario</span>
                    </div>
                </div>
            </header>

            <!-- Sidebar -->
            <aside class="sidebar">
                <div class="logo-container">
                    <i class="fas fa-warehouse"></i>
                    <h2>COPAPI</h2>
                </div>
                <nav class="nav-menu">
                    <ul>
                        <li class="nav-item active" data-section="dashboard">
                            <a href="#">
                                <i class="fas fa-tachometer-alt"></i>
                                <span>Dashboard</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="reports">
                            <a href="#">
                                <i class="fas fa-chart-bar"></i>
                                <span>Reportes</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="users">
                            <a href="#">
                                <i class="fas fa-users"></i>
                                <span>Usuarios</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="projects">
                            <a href="#">
                                <i class="fas fa-project-diagram"></i>
                                <span>Proyectos</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="materials">
                            <a href="#">
                                <i class="fas fa-boxes"></i>
                                <span>Materiales</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="ingress">
                            <a href="#">
                                <i class="fas fa-sign-in-alt"></i>
                                <span>Ingresos</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="egress">
                            <a href="#">
                                <i class="fas fa-sign-out-alt"></i>
                                <span>Salidas</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="stock">
                            <a href="#">
                                <i class="fas fa-boxes-stacked"></i>
                                <span>Stock</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="audit">
                            <a href="#">
                                <i class="fas fa-clipboard-check"></i>
                                <span>Auditoría</span>
                            </a>
                        </li>
                        <li class="nav-item" data-section="settings">
                            <a href="#">
                                <i class="fas fa-cog"></i>
                                <span>Configuración</span>
                            </a>
                        </li>
                        <li class="nav-item" id="logoutBtn">
                            <a href="#">
                                <i class="fas fa-sign-out-alt"></i>
                                <span>Salir</span>
                            </a>
                        </li>
                    </ul>
                </nav>
            </aside>

            <!-- Main Content -->
            <main class="main-content">
                <!-- Dashboard Section -->
                <section id="dashboard" class="content-section active"></section>

                <!-- Materials Section -->
                <section id="materials" class="content-section"></section>

                <!-- Projects Section -->
                <section id="projects" class="content-section"></section>

                <!-- Inventory Section -->
                <section id="inventory" class="content-section"></section>

                <!-- Reports Section -->
                <section id="reports" class="content-section"></section>

                <!-- Users Section (Admin only) -->
                <section id="users" class="content-section admin-only"></section>

                <!-- Ingresos Section -->
                <section id="ingress" class="content-section"></section>

                <!-- Salidas Section -->
                <section id="egress" class="content-section"></section>

                <!-- Stock Section -->
                <section id="stock" class="content-section"></section>
            </main>
        `;
    }

    /**
     * Render the main application
     * @param {string} targetSelector - CSS selector for target container
     */
    render(targetSelector) {
        const target = document.querySelector(targetSelector);
        if (!target) {
            console.error('Target container not found:', targetSelector);
            return false;
        }

        target.innerHTML = this.template;
        console.log('Main app rendered in:', targetSelector);
        return true;
    }

    /**
     * Initialize event listeners for the main application
     */
    initializeEventListeners() {
        if (this.initialized) {
            console.log('Main app already initialized');
            return;
        }

        this.initializeNavigation();
        this.initializeMenuToggle();
        this.initializeLogout();
        
        this.initialized = true;
        console.log('Main app event listeners initialized');
    }

    /**
     * Initialize navigation menu
     */
    initializeNavigation() {
        const navItems = document.querySelectorAll('.nav-item[data-section]');
        const sections = document.querySelectorAll('.content-section');
        const pageTitle = document.querySelector('.page-title');

        navItems.forEach(item => {
            if (!item.hasAttribute('data-initialized')) {
                item.setAttribute('data-initialized', 'true');
                
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const targetSectionId = item.getAttribute('data-section');
                    
                    // Update active nav item
                    navItems.forEach(nav => nav.classList.remove('active'));
                    item.classList.add('active');
                    
                    // Clear all sections before showing the target
                    sections.forEach(s => {
                        s.classList.remove('active');
                        // Clear content to prevent stacking
                        s.innerHTML = '';
                    });
                    
                    const targetSection = document.getElementById(targetSectionId);
                    if (targetSection) {
                        targetSection.classList.add('active');
                        // Update page title
                        const sectionHeader = targetSection.querySelector('.section-header h2');
                        if (sectionHeader && pageTitle) {
                            pageTitle.textContent = sectionHeader.textContent;
                        }
                    }
                    
                    // Load section data
                    this.loadSectionData(targetSectionId);
                    this.currentSection = targetSectionId;

                    // Close sidebar on mobile
                    this.closeSidebarOnMobile();
                });
            }
        });
    }

    /**
     * Initialize menu toggle functionality
     */
    initializeMenuToggle() {
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('overlay');
        
        if (menuToggle && sidebar && overlay && !menuToggle.hasAttribute('data-initialized')) {
            menuToggle.setAttribute('data-initialized', 'true');
            
            menuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
                overlay.classList.toggle('active');
            });

            overlay.addEventListener('click', () => {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
            });
        }
    }

    /**
     * Initialize logout functionality
     */
    async initializeLogout() {
        const logoutBtns = document.querySelectorAll('#logoutBtn');
        
        logoutBtns.forEach(btn => {
            if (!btn.hasAttribute('data-initialized')) {
                btn.setAttribute('data-initialized', 'true');
                
                btn.addEventListener('click', async () => {
                    try {
                        const authModule = await import('../auth/auth.js');
                        const uiModule = await import('../core/ui.js');
                        
                        if (authModule.authManager && uiModule.uiManager) {
                            await authModule.authManager.logout();
                            uiModule.uiManager.showToast('Sesión cerrada', 'info');
                        }
                    } catch (error) {
                        console.error('Logout error:', error);
                    }
                });
            }
        });
    }

    /**
     * Load data for a specific section
     * @param {string} section - Section ID
     */
    async loadSectionData(section) {
        console.log('Loading section data:', section);
        
        try {
            // Import dynamically to avoid circular dependency
            const appModule = await import('../core/app.js');
            if (appModule.loadSectionData) {
                appModule.loadSectionData(section);
            } else {
                console.error('loadSectionData function not found in app module');
            }
        } catch (error) {
            console.error('Error loading section data:', error);
        }
    }

    /**
     * Close sidebar on mobile
     */
    closeSidebarOnMobile() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('overlay');
        
        if (sidebar && overlay && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
        }
    }

    /**
     * Update user information in the UI
     * @param {Object} user - User data
     */
    updateUserInfo(user) {
        const usernameDisplay = document.getElementById('usernameDisplay');
        if (usernameDisplay) {
            usernameDisplay.textContent = user.nombre_completo || user.username;
            console.log('User info updated:', usernameDisplay.textContent);
        }
    }

    /**
     * Get current active section
     * @returns {string} - Current section ID
     */
    getCurrentSection() {
        return this.currentSection;
    }

    /**
     * Set active section
     * @param {string} sectionId - Section ID to activate
     */
    setActiveSection(sectionId) {
        const navItems = document.querySelectorAll('.nav-item[data-section]');
        const sections = document.querySelectorAll('.content-section');

        // Update active nav item
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === sectionId) {
                item.classList.add('active');
            }
        });

        // Clear all sections before showing the target
        sections.forEach(section => {
            section.classList.remove('active');
            // Clear content to prevent stacking
            section.innerHTML = '';
        });

        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        this.currentSection = sectionId;
        console.log('Active section set to:', sectionId);
    }

    /**
     * Clean up the main application
     */
    destroy() {
        // Remove event listeners
        const navItems = document.querySelectorAll('.nav-item[data-initialized]');
        navItems.forEach(item => {
            item.removeAttribute('data-initialized');
            item.replaceWith(item.cloneNode(true));
        });

        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.removeAttribute('data-initialized');
        }

        const logoutBtns = document.querySelectorAll('#logoutBtn[data-initialized]');
        logoutBtns.forEach(btn => {
            btn.removeAttribute('data-initialized');
            btn.replaceWith(btn.cloneNode(true));
        });

        this.initialized = false;
        console.log('Main app destroyed');
    }
}

// Export singleton instance
const mainApp = new MainApp();
window.mainApp = mainApp; // For vanilla JS compatibility
export { mainApp, MainApp };