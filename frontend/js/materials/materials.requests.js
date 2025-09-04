// API requests for materials domain
import { addAuthHeader } from '../auth/auth.js';

export const materialsRequests = {
    /**
     * Get all materials
     * @returns {Promise} - API response
     */
    async getMaterials() {
        try {
            const response = await fetch('/api/materials', {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching materials:', error);
            throw error;
        }
    },

    /**
     * Create a new material
     * @param {Object} materialData - Material data to create
     * @returns {Promise} - API response
     */
    async createMaterial(materialData) {
        try {
            const headers = addAuthHeader();
            headers['Content-Type'] = 'application/json';
            
            const response = await fetch('/api/materials', {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(materialData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating material:', error);
            throw error;
        }
    },

    /**
     * Update an existing material
     * @param {number} materialId - ID of the material to update
     * @param {Object} materialData - Updated material data
     * @returns {Promise} - API response
     */
    async updateMaterial(materialId, materialData) {
        try {
            const headers = addAuthHeader();
            headers['Content-Type'] = 'application/json';
            
            const response = await fetch(`/api/materials/${materialId}`, {
                method: 'PUT',
                headers: headers,
                body: JSON.stringify(materialData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating material:', error);
            throw error;
        }
    },

    /**
     * Delete a material
     * @param {number} materialId - ID of the material to delete
     * @returns {Promise} - API response
     */
    async deleteMaterial(materialId) {
        try {
            const response = await fetch(`/api/materials/${materialId}`, {
                method: 'DELETE',
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error deleting material:', error);
            throw error;
        }
    },

    /**
     * Export materials report
     * @param {string} reportType - Type of report to export (e.g., 'materials')
     * @returns {Promise} - API response
     */
    async exportMaterials() {
        try {
            const headers = addAuthHeader();
            headers['Content-Type'] = 'application/json';
            
            const response = await fetch('/api/reports/export/materials', {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ filters: {} }) // Assuming no specific filters for now
            });
            return await response.json();
        } catch (error) {
            console.error('Error exporting materials:', error);
            throw error;
        }
    }
};