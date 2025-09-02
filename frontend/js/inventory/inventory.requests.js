// API requests for inventory domain
const inventoryRequests = {
    /**
     * Get current stock for all materials
     * @returns {Promise} - API response
     */
    async getStock() {
        try {
            const response = await fetch('/api/inventory/stock', {
            });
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
            const response = await fetch('/api/materials', {
            });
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
            const response = await fetch('/api/projects', {
            });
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
            const response = await fetch('/api/inventory/ingress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
            const response = await fetch('/api/inventory/egress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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
            const response = await fetch(`/api/inventory/ingress?${params.toString()}`, {
            });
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
            const response = await fetch(`/api/inventory/egress?${params.toString()}`, {
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching egress history:', error);
            throw error;
        }
    }
};