// API requests for ingresos domain
import { ApiUtils } from '../core/api-utils.js';

export const ingresosRequests = {
    /**
     * Get all ingresos
     * @param {Object} filters - Optional filters for the request
     * @returns {Promise} - API response
     */
    async getIngresos(filters = {}) {
        try {
            let url = '/api/ingresos';
            const params = new URLSearchParams();
            
            // Add filters as query parameters
            if (filters.fecha_inicio) {
                params.append('fecha_inicio', filters.fecha_inicio);
            }
            if (filters.fecha_fin) {
                params.append('fecha_fin', filters.fecha_fin);
            }
            if (filters.id_proveedor) {
                params.append('id_proveedor', filters.id_proveedor);
            }
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await ApiUtils.fetchWithAuth(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching ingresos:', error);
            throw error;
        }
    },

    /**
     * Get a specific ingreso by ID
     * @param {number} ingresoId - ID of the ingreso
     * @returns {Promise} - API response
     */
    async getIngreso(ingresoId) {
        try {
            const response = await ApiUtils.fetchWithAuth(`/api/ingresos/${ingresoId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching ingreso:', error);
            throw error;
        }
    },

    /**
     * Create a new ingreso
     * @param {Object} ingresoData - Ingreso data to create
     * @returns {Promise} - API response
     */
    async createIngreso(ingresoData) {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/ingresos', {
                method: 'POST',
                body: JSON.stringify(ingresoData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating ingreso:', error);
            throw error;
        }
    },

    /**
     * Get ingresos summary/dashboard data
     * @param {Object} filters - Optional filters
     * @returns {Promise} - API response
     */
    async getIngresosSummary(filters = {}) {
        try {
            let url = '/api/ingresos/summary';
            const params = new URLSearchParams();
            
            if (filters.fecha_inicio) {
                params.append('fecha_inicio', filters.fecha_inicio);
            }
            if (filters.fecha_fin) {
                params.append('fecha_fin', filters.fecha_fin);
            }
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await ApiUtils.fetchWithAuth(url);
            return await response.json();
        } catch (error) {
            console.error('Error fetching ingresos summary:', error);
            throw error;
        }
    },

    /**
     * Get recent ingresos for dashboard
     * @param {number} limit - Number of recent ingresos to fetch
     * @returns {Promise} - API response
     */
    async getRecentIngresos(limit = 5) {
        try {
            const response = await ApiUtils.fetchWithAuth(`/api/ingresos/recent?limit=${limit}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching recent ingresos:', error);
            throw error;
        }
    },

    /**
     * Export ingresos to CSV
     * @param {Object} filters - Optional filters for export
     * @returns {Promise} - API response (blob for download)
     */
    async exportIngresos(filters = {}) {
        try {
            let url = '/api/ingresos/export/csv';
            const params = new URLSearchParams();
            
            if (filters.fecha_inicio) {
                params.append('fecha_inicio', filters.fecha_inicio);
            }
            if (filters.fecha_fin) {
                params.append('fecha_fin', filters.fecha_fin);
            }
            if (filters.id_proveedor) {
                params.append('id_proveedor', filters.id_proveedor);
            }
            
            if (params.toString()) {
                url += '?' + params.toString();
            }
            
            const response = await ApiUtils.fetchWithAuth(url);
            
            if (response.ok) {
                // Return blob for file download
                return await response.blob();
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error exporting ingresos');
            }
        } catch (error) {
            console.error('Error exporting ingresos:', error);
            throw error;
        }
    },

    /**
     * Get catalog data for forms (proveedores, almacenes, materiales)
     * @returns {Promise} - API response with catalog data
     */
    async getCatalogData() {
        try {
            const [proveedoresRes, almacenesRes, materialesRes] = await Promise.all([
                ApiUtils.fetchWithAuth('/api/ingresos/catalogs/proveedores'),
                ApiUtils.fetchWithAuth('/api/ingresos/catalogs/almacenes'),
                ApiUtils.fetchWithAuth('/api/ingresos/catalogs/materiales')
            ]);

            const [proveedores, almacenes, materiales] = await Promise.all([
                proveedoresRes.json(),
                almacenesRes.json(),
                materialesRes.json()
            ]);

            return {
                success: true,
                data: {
                    proveedores: proveedores.data || [],
                    almacenes: almacenes.data || [],
                    materiales: materiales.data || []
                }
            };
        } catch (error) {
            console.error('Error fetching catalog data:', error);
            throw error;
        }
    },

    /**
     * Get proveedores list
     * @returns {Promise} - API response
     */
    async getProveedores() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/ingresos/catalogs/proveedores');
            return await response.json();
        } catch (error) {
            console.error('Error fetching proveedores:', error);
            throw error;
        }
    },

    /**
     * Get almacenes list
     * @returns {Promise} - API response
     */
    async getAlmacenes() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/ingresos/catalogs/almacenes');
            return await response.json();
        } catch (error) {
            console.error('Error fetching almacenes:', error);
            throw error;
        }
    },

    /**
     * Get materiales list
     * @returns {Promise} - API response
     */
    async getMateriales() {
        try {
            const response = await ApiUtils.fetchWithAuth('/api/ingresos/catalogs/materiales');
            return await response.json();
        } catch (error) {
            console.error('Error fetching materiales:', error);
            throw error;
        }
    }
};
