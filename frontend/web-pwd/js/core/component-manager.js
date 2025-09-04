// Component Manager for handling JS components
class ComponentManager {
    constructor() {
        this.components = new Map();
        this.currentPage = null;
        this.activeInstances = new Map();
        this.defaultPaths = {
            'loginPage': '/js/components/login-page.ui.js',
            'mainApp': '/js/components/main-app.ui.js'
        };
    }

    /**
     * Load a JS component class
     * @param {string} componentId - ID for the component
     * @param {string} importPath - Path to component JS module
     * @returns {Promise} - Promise that resolves when component is loaded
     */
    async loadComponent(componentId, importPath) {
        try {
            // Check if component is already loaded
            if (this.components.has(componentId)) {
                console.log(`Component ${componentId} already loaded`);
                return this.components.get(componentId);
            }

            // Dynamically import the component
            const module = await import(importPath);
            
            // Get the component class (handle both default and named exports)
            let ComponentClass;
            if (module.default) {
                ComponentClass = module.default;
            } else if (module[componentId]) {
                ComponentClass = module[componentId];
            } else {
                // Look for a class that matches the component name pattern
                const className = this.toClassName(componentId);
                ComponentClass = module[className];
                
                // If still not found, try to find any exported class
                if (!ComponentClass) {
                    const exportedKeys = Object.keys(module);
                    for (const key of exportedKeys) {
                        const value = module[key];
                        if (typeof value === 'function' && value.prototype && value.prototype.constructor) {
                            ComponentClass = value;
                            break;
                        }
                    }
                }
            }

            if (!ComponentClass) {
                throw new Error(`Component class not found in module: ${importPath}`);
            }

            // Store the component class
            this.components.set(componentId, ComponentClass);
            console.log(`Component ${componentId} loaded successfully from ${importPath}`);
            
            return ComponentClass;
        } catch (error) {
            console.error(`Error loading component ${componentId}:`, error);
            throw error;
        }
    }

    /**
     * Render and initialize a JS component
     * @param {string} componentId - ID of the component to render
     * @param {string} targetSelector - CSS selector for target container
     * @returns {Promise<Object>} - Promise that resolves with component instance
     */
    async renderComponent(componentId, targetSelector) {
        try {
            // Load component module if not already loaded
            const module = await this.loadComponent(componentId, this.defaultPaths[componentId]);
            
            // Destroy existing instance if any
            const existingInstance = this.activeInstances.get(componentId);
            if (existingInstance) {
                if (typeof existingInstance.destroy === 'function') {
                    existingInstance.destroy();
                }
                this.activeInstances.delete(componentId);
            }

            // Get component instance from module (for vanilla JS, components attach to window)
            let componentInstance;
            
            // Check if component is available on window object
            if (window[componentId]) {
                componentInstance = window[componentId];
            } else {
                // Look for exported instance in module
                const instanceKey = this.toCamelCase(componentId);
                if (module[instanceKey]) {
                    componentInstance = module[instanceKey];
                } else {
                    // Look for any exported object that has render method
                    const exportedKeys = Object.keys(module);
                    for (const key of exportedKeys) {
                        const value = module[key];
                        if (value && typeof value.render === 'function') {
                            componentInstance = value;
                            break;
                        }
                    }
                }
            }

            if (!componentInstance) {
                throw new Error(`Component instance not found for ${componentId}`);
            }
            
            // Render the component
            const renderSuccess = componentInstance.render(targetSelector);
            if (!renderSuccess) {
                throw new Error(`Failed to render component ${componentId}`);
            }

            // Initialize event listeners
            if (typeof componentInstance.initializeEventListeners === 'function') {
                componentInstance.initializeEventListeners();
            }

            // Store the active instance
            this.activeInstances.set(componentId, componentInstance);
            
            console.log(`Component ${componentId} rendered and initialized in ${targetSelector}`);
            return componentInstance;
            
        } catch (error) {
            console.error(`Error rendering component ${componentId}:`, error);
            throw error;
        }
    }

    /**
     * Convert component ID to camelCase
     * @param {string} componentId - Component ID
     * @returns {string} - camelCase version
     */
    toCamelCase(componentId) {
        return componentId
            .split('-')
            .map((word, index) => index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1))
            .join('');
    }

    /**
     * Show a specific page component
     * @param {string} pageId - ID of the page to show
     * @returns {Promise<Object>} - Promise that resolves with component instance
     */
    async showPage(pageId) {
        try {
            // Clear current page
            await this.clearCurrentPage();

            // Render and initialize the new page
            const componentInstance = await this.renderComponent(pageId, '#app');
            
            // Set as current page
            this.currentPage = pageId;
            
            console.log(`Page ${pageId} is now active`);
            return componentInstance;
            
        } catch (error) {
            console.error(`Error showing page ${pageId}:`, error);
            throw error;
        }
    }

    /**
     * Clear current page
     */
    async clearCurrentPage() {
        if (this.currentPage) {
            const currentInstance = this.activeInstances.get(this.currentPage);
            if (currentInstance) {
                if (typeof currentInstance.destroy === 'function') {
                    currentInstance.destroy();
                }
                this.activeInstances.delete(this.currentPage);
            }
            
            // Clear the app container
            const appContainer = document.querySelector('#app');
            if (appContainer) {
                appContainer.innerHTML = '';
            }
            
            console.log(`Current page ${this.currentPage} cleared`);
            this.currentPage = null;
        }
    }

    /**
     * Get current page ID
     * @returns {string} - Current page ID
     */
    getCurrentPage() {
        return this.currentPage;
    }

    /**
     * Get active component instance
     * @param {string} componentId - ID of the component
     * @returns {Object|null} - Component instance or null
     */
    getComponentInstance(componentId) {
        return this.activeInstances.get(componentId);
    }

    /**
     * Check if a component is loaded
     * @param {string} componentId - ID of the component
     * @returns {boolean} - True if component is loaded
     */
    isComponentLoaded(componentId) {
        return this.components.has(componentId);
    }

    /**
     * Check if a component is active (has an instance)
     * @param {string} componentId - ID of the component
     * @returns {boolean} - True if component is active
     */
    isComponentActive(componentId) {
        return this.activeInstances.has(componentId);
    }

    /**
     * Convert component ID to class name
     * @param {string} componentId - Component ID
     * @returns {string} - Class name
     */
    toClassName(componentId) {
        return componentId
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join('');
    }

    /**
     * Check if component exists on window object
     * @param {string} componentId - Component ID
     * @returns {boolean} - True if component exists
     */
    componentExists(componentId) {
        return window[componentId] !== undefined;
    }

    /**
     * Destroy all active components
     */
    destroyAll() {
        this.activeInstances.forEach((instance, componentId) => {
            if (typeof instance.destroy === 'function') {
                instance.destroy();
            }
        });
        this.activeInstances.clear();
        this.currentPage = null;
        console.log('All components destroyed');
    }
}

export const componentManager = new ComponentManager();