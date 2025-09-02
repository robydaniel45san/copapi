// API requests for users domain
const usersRequests = {
    /**
     * Get all users (admin only)
     * @returns {Promise} - API response
     */
    async getUsers() {
        try {
            const response = await fetch('/api/auth/users', {
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    },

    /**
     * Register a new user (admin only)
     * @param {Object} userData - User data to register
     * @returns {Promise} - API response
     */
    async createUser(userData) {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    },

    /**
     * Update an existing user (admin only)
     * @param {number} userId - ID of the user to update
     * @param {Object} userData - Updated user data
     * @returns {Promise} - API response
     */
    async updateUser(userId, userData) {
        try {
            const response = await fetch(`/api/auth/profile/${userId}`, { // Assuming an admin endpoint for updating any user
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    },

    /**
     * Delete a user (admin only)
     * @param {number} userId - ID of the user to delete
     * @returns {Promise} - API response
     */
    async deleteUser(userId) {
        try {
            const response = await fetch(`/api/auth/users/${userId}`, { // Assuming an admin endpoint for deleting any user
                method: 'DELETE',
            });
            return await response.json();
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
};