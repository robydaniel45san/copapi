// API requests for authentication
import { addAuthHeader } from './auth.js';
import { ApiUtils } from '../core/api-utils.js';

export const authRequests = {
    /**
     * Login request to authenticate user
     * @param {string} username - User's username
     * @param {string} password - User's password
     * @returns {Promise} - API response
     */
    async login(username, password) {
        try {
            const response = await ApiUtils.fetchApi('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            return await response.json();
        } catch (error) {
            console.error('Login request failed:', error);
            throw error;
        }
    },

    /**
     * Logout request to end user session
     * @returns {Promise} - API response
     */
    async logout() {
        try {
            const token = localStorage.getItem('copapi_auth_token');
            await ApiUtils.fetchWithAuth('/api/auth/logout', {
                method: 'POST',
                headers: addAuthHeader()
            });
        } catch (error) {
            console.error('Logout request failed:', error);
            throw error;
        }
    },

    /**
     * Get current user profile
     * @returns {Promise} - API response with user data
     */
    async getCurrentUser() {
        try {
            const token = localStorage.getItem('copapi_auth_token');
            const response = await ApiUtils.fetchWithAuth('/api/auth/profile', {
                headers: addAuthHeader()
            });
            
            if (response.ok) {
                return await response.json();
            }
            
            throw new Error('Failed to fetch user profile');
        } catch (error) {
            console.error('Get user profile request failed:', error);
            throw error;
        }
    },

    /**
     * Get current user info (simpler version)
     * @returns {Promise} - API response with user data
     */
    async getCurrentUserSimple() {
        try {
            const token = localStorage.getItem('copapi_auth_token');
            const response = await ApiUtils.fetchWithAuth('/api/auth/me', {
                headers: addAuthHeader()
            });
            
            if (response.ok) {
                return await response.json();
            }
            
            throw new Error('Failed to fetch user info');
        } catch (error) {
            console.error('Get user info request failed:', error);
            throw error;
        }
    },

    /**
     * Validate current token
     * @returns {Promise} - API response with validation result
     */
    async validateToken() {
        try {
            const token = localStorage.getItem('copapi_auth_token');
            const response = await ApiUtils.fetchWithAuth('/api/auth/validate-token', {
                method: 'POST',
                headers: addAuthHeader()
            });
            
            if (response.ok) {
                return await response.json();
            }
            
            throw new Error('Failed to validate token');
        } catch (error) {
            console.error('Validate token request failed:', error);
            throw error;
        }
    }
};