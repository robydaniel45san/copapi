// API requests for reports domain
import { addAuthHeader } from '../auth/auth.js';

export const reportsRequests = {
    /**
     * Get inventory summary report
     * @returns {Promise} - API response
     */
    async getInventorySummary() {
        try {
            const response = await fetch('/api/reports/inventory-summary', {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching inventory summary:', error);
            throw error;
        }
    },

    /**
     * Get materials movements report
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async getMovementsReport(filters = {}) {
        try {
            const params = new URLSearchParams(filters);
            const response = await fetch(`/api/reports/movements?${params.toString()}`, {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching movements report:', error);
            throw error;
        }
    },

    /**
     * Get project materials report
     * @param {number} projectId - Project ID
     * @returns {Promise} - API response
     */
    async getProjectMaterialsReport(projectId) {
        try {
            const response = await fetch(`/api/reports/project-materials?project_id=${projectId}`, {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching project materials report:', error);
            throw error;
        }
    },

    /**
     * Get low stock report
     * @returns {Promise} - API response
     */
    async getLowStockReport() {
        try {
            const response = await fetch('/api/reports/low-stock', {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching low stock report:', error);
            throw error;
        }
    },

    /**
     * Get monthly summary report
     * @param {number} year - Year
     * @param {number} month - Month
     * @returns {Promise} - API response
     */
    async getMonthlySummary(year, month) {
        try {
            const response = await fetch(`/api/reports/monthly-summary?year=${year}&month=${month}`, {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching monthly summary:', error);
            throw error;
        }
    },

    /**
     * Get supplier performance report
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async getSupplierPerformance(filters = {}) {
        try {
            const params = new URLSearchParams(filters);
            const response = await fetch(`/api/reports/supplier-performance?${params.toString()}`, {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching supplier performance:', error);
            throw error;
        }
    },

    /**
     * Export report to JSON format
     * @param {string} reportType - Type of report to export
     * @param {Object} filters - Filter parameters
     * @returns {Promise} - API response
     */
    async exportReport(reportType, filters = {}) {
        try {
            const response = await fetch(`/api/reports/export/${reportType}`, {
                method: 'POST',
                headers: addAuthHeader(),
                body: JSON.stringify({ filters })
            });
            return await response.json();
        } catch (error) {
            console.error('Error exporting report:', error);
            throw error;
        }
    },

    /**
     * Get dashboard data
     * @returns {Promise} - API response
     */
    async getDashboardData() {
        try {
            const response = await fetch('/api/reports/dashboard', {
                headers: addAuthHeader()
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            throw error;
        }
    }
};