// Utility functions for API requests with authentication
export class ApiUtils {
    /**
     * Build full API URL from endpoint
     * @param {string} endpoint - API endpoint (e.g., '/auth/login')
     * @returns {string} - Full API URL
     */
    static buildApiUrl(endpoint) {
        const baseUrl = window.CONFIG?.API_BASE_URL || '';
        
        // If baseUrl ends with /api and endpoint starts with /api, remove /api from endpoint
        if (baseUrl.endsWith('/api') && endpoint.startsWith('/api/')) {
            return baseUrl + endpoint.substring(4); // Remove '/api' from endpoint
        }
        
        // Remove double slashes
        return baseUrl.replace(/\/+$/, '') + endpoint.replace(/^\/+/, '');
    }
    /**
     * Get headers with authentication token
     * @returns {Object} - Headers object with Authorization token
     */
    static getAuthHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        
        const token = localStorage.getItem('copapi_auth_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        return headers;
    }

    /**
     * Make authenticated API request
     * @param {string} url - API endpoint URL
     * @param {Object} options - Fetch options
     * @returns {Promise} - Fetch response
     */
    static async fetchWithAuth(url, options = {}) {
        const fullUrl = this.buildApiUrl(url);
        const headers = this.getAuthHeaders();
        
        const fetchOptions = {
            ...options,
            headers: {
                ...headers,
                ...options.headers
            }
        };

        return fetch(fullUrl, fetchOptions);
    }

    /**
     * Make API request with full URL construction
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Fetch options
     * @returns {Promise} - Fetch response
     */
    static async fetchApi(endpoint, options = {}) {
        const fullUrl = this.buildApiUrl(endpoint);
        return fetch(fullUrl, options);
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} - True if user has valid token
     */
    static isAuthenticated() {
        const token = localStorage.getItem('copapi_auth_token');
        return !!token;
    }

    /**
     * Get current user from localStorage
     * @returns {Object|null} - User object or null
     */
    static getCurrentUser() {
        const userData = localStorage.getItem('copapi_user_data');
        if (userData) {
            try {
                return JSON.parse(userData);
            } catch (error) {
                console.error('Error parsing user data:', error);
                return null;
            }
        }
        return null;
    }
}