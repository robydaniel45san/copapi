// HTTP requests for salidas domain
import { ApiUtils } from '../core/api-utils.js';

export const salidasRequests = {
    /**
     * Get all salidas with optional filters
     * @param {Object} filters - Filter parameters
     * @returns {Promise} Response promise
     */
    async getSalidas(filters = {}) {
        try {
            let url = '/api/salidas';
            const params = new URLSearchParams();
            
            // Add filters as query parameters
            Object.keys(filters).forEach(key => {
                if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                    params.append(key, filters[key]);
                }
            });
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await ApiUtils.fetchWithAuth(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching salidas:', error);
            throw error;
        }
    },

    /**
     * Get a specific salida by ID
     * @param {number} salidaId - Salida ID
     * @returns {Promise} Response promise
     */
    async getSalidaById(salidaId) {
        try {
            const response = await ApiUtils.fetchWithAuth(`/api/salidas/${salidaId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching salida:', error);
            throw error;
        }
    },

    /**
     * Create a new salida
     * @param {Object} salidaData - Salida data
     * @returns {Promise} Response promise
     */
    async createSalida(salidaData) {
        try {
            console.log('Creating salida with data:', salidaData);
            
            const response = await ApiUtils.fetchWithAuth('/api/salidas', {
                method: 'POST',
                body: JSON.stringify(salidaData)
            });
            
            const data = await response.json();
            console.log('Create salida response:', data);
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('Error creating salida:', error);
            throw error;
        }
    },

    /**
     * Get available materials for a warehouse
     * @param {number} almacenId - Warehouse ID
     * @returns {Promise} Response promise
     */
    async getAvailableMaterials(almacenId) {
        try {
            const response = await ApiUtils.fetchWithAuth(`/api/salidas/materials/${almacenId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching available materials:', error);
            throw error;
        }
    },

    /**
     * Check stock availability for materials
     * @param {Object} stockData - Stock check data
     * @returns {Promise} Response promise
     */
    async checkStock(stockData) {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/salidas/stock-check', {
                method: 'POST',
                body: JSON.stringify(stockData)
            });
            
            return await response.json();
        } catch (error) {
            console.error('Error checking stock:', error);
            throw error;
        }
    },

    /**
     * Get dashboard data for salidas
     * @returns {Promise} Response promise
     */
    async getDashboardData() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/salidas/dashboard');
            return await response.json();
        } catch (error) {
            console.error('Error fetching salidas dashboard data:', error);
            throw error;
        }
    },

    /**
     * Get catalog data (projects, warehouses)
     * @returns {Promise} Response promise
     */
    async getCatalogData() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/salidas/catalog');
            return await response.json();
        } catch (error) {
            console.error('Error fetching catalog data:', error);
            throw error;
        }
    },

    /**
     * Export salidas to CSV
     * @param {Object} filters - Filter parameters
     * @returns {Promise} Response promise
     */
    async exportSalidas(filters = {}) {
        try {
            let url = '/api/salidas/export/csv';
            const params = new URLSearchParams();
            
            Object.keys(filters).forEach(key => {
                if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
                    params.append(key, filters[key]);
                }
            });
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await ApiUtils.fetchWithAuth(url);
            
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }
            
            // Return blob for file download
            return await response.blob();
        } catch (error) {
            console.error('Error exporting salidas:', error);
            throw error;
        }
    }
};
