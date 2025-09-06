// API requests for inventory domain
import { ApiUtils } from '../core/api-utils.js';

export const inventoryRequests = {
    /**
     * Get current stock for all materials
     * @returns {Promise} - API response
     */
    async getStock() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/inventory/stock');
            return await response.json();
        } catch (error) {
            console.error('Error fetching stock:', error);
            throw error;
        }
    },

    /**
     * Get materials list
     * @returns {Promise} - API response
     */
    async getMaterials() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/materials');
            return await response.json();
        } catch (error) {
            console.error('Error fetching materials:', error);
            throw error;
        }
    },

    /**
     * Get projects list
     * @returns {Promise} - API response
     */
    async getProjects() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/projects');
            return await response.json();
        } catch (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }
    },

    /**
     * Create material ingress
     * @param {Object} ingressData - Ingress data
     * @returns {Promise} - API response
     */
    async createIngress(ingressData) {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/inventory/ingress', {
                method: 'POST',
                body: JSON.stringify(ingressData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating ingress:', error);
            throw error;
        }
    },

    /**
     * Create material egress
     * @param {Object} egressData - Egress data
     * @returns {Promise} - API response
     */
    async createEgress(egressData) {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/inventory/egress', {
                method: 'POST',
                body: JSON.stringify(egressData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating egress:', error);
            throw error;
        }
    },

    /**
     * Get ingress history
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async getIngressHistory(filters = {}) {
        try {
            const params = new URLSearchParams(filters);
            const response = await ApiUtils.fetchWithAuth(`/api/inventory/ingress?${params.toString()}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching ingress history:', error);
            throw error;
        }
    },

    /**
     * Get egress history
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async getEgressHistory(filters = {}) {
        try {
            const params = new URLSearchParams(filters);
            const response = await ApiUtils.fetchWithAuth(`/api/inventory/egress?${params.toString()}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching egress history:', error);
            throw error;
        }
    },

    /**
     * Get inventory dashboard data
     * @returns {Promise} - API response
     */
    async getDashboard() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/inventory/dashboard');
            return await response.json();
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            throw error;
        }
    },

    /**
     * Get materials with low stock
     * @param {number} threshold - Stock threshold percentage
     * @returns {Promise} - API response
     */
    async getLowStockMaterials(threshold = 0.1) {
        try {
            const response = await ApiUtils.fetchWithAuth(`/api/inventory/low-stock?threshold=${threshold}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching low stock materials:', error);
            throw error;
        }
    },

    /**
     * Create inventory adjustment
     * @param {Object} adjustmentData - Adjustment data
     * @returns {Promise} - API response
     */
    async createAdjustment(adjustmentData) {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/inventory/adjustments', {
                method: 'POST',
                body: JSON.stringify(adjustmentData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating adjustment:', error);
            throw error;
        }
    },

    /**
     * Get inventory movements
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async getMovements(filters = {}) {
        try {
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    params.append(key, filters[key]);
                }
            });
            const response = await ApiUtils.fetchWithAuth(`/api/inventory/movements${params.toString() ? '?' + params.toString() : ''}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching movements:', error);
            throw error;
        }
    },

    /**
     * Export inventory report
     * @param {string} reportType - Type of report (stock, movements, low_stock)
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - Blob response
     */
    async exportReport(reportType, filters = {}) {
        try {
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    params.append(key, filters[key]);
                }
            });
            
            const response = await ApiUtils.fetchWithAuth(`/api/inventory/export/${reportType}${params.toString() ? '?' + params.toString() : ''}`);
            
            if (response.ok) {
                return await response.blob();
            } else {
                throw new Error('Error exporting report');
            }
        } catch (error) {
            console.error('Error exporting report:', error);
            throw error;
        }
    }
};
