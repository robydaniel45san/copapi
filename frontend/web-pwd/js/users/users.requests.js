// API requests for users domain
import { addAuthHeader } from '../auth/auth.js';

export const usersRequests = {
    /**
     * Get all users (admin only)
     * @returns {Promise} - API response
     */
    async getUsers() {
        try {
            const response = await fetch('/api/auth/users', {
                headers: addAuthHeader()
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
            const headers = addAuthHeader();
            headers['Content-Type'] = 'application/json';
            
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: headers,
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
            const headers = addAuthHeader();
            headers['Content-Type'] = 'application/json';
            
            const url = `/api/auth/profile/${userId}`;
            console.log('Sending PUT request to:', url);
            console.log('Request headers:', headers);
            console.log('Request body:', JSON.stringify(userData));
            
            const response = await fetch(url, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify(userData)
            });
            
            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);
            
            const responseData = await response.json();
            console.log('Response data:', responseData);
            
            return responseData;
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
            const response = await fetch(`/api/auth/users/${userId}`, {
                method: 'DELETE',
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
};