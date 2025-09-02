// API requests for authentication
export const authRequests = {
    /**
     * Login request to authenticate user
     * @param {string} username - User's username
     * @param {string} password - User's password
     * @returns {Promise} - API response
     */
    async login(username, password) {
        try {
            const response = await fetch('/api/auth/login', {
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
            await fetch('/api/auth/logout', {
                method: 'POST'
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
            const response = await fetch('/api/auth/profile');
            
            if (response.ok) {
                return await response.json();
            }
            
            throw new Error('Failed to fetch user profile');
        } catch (error) {
            console.error('Get user profile request failed:', error);
            throw error;
        }
    }
};