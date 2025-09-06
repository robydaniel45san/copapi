// Core ingresos management logic
import { uiManager } from '../core/ui.js';
import { ingresosUI } from './ingresos.ui.js';
import { ingresosRequests } from './ingresos.requests.js';

class IngresosManager {
    constructor() {
        this.ingresos = [];
        this.catalogData = null;
        this.currentFilters = {};
        this.isLoading = false;
    }

    /**
     * Load ingresos with current filters
     */
    async loadIngresos() {
        try {
            this.isLoading = true;
            // Show global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'flex';

            // Get filter values
            this.currentFilters = this.getFilterValues();

            const response = await ingresosRequests.getIngresos(this.currentFilters);
            
            if (response.success) {
                this.ingresos = response.data || [];
                ingresosUI.renderIngresosTable(this.ingresos);
                
                // Load dashboard metrics
                await this.loadDashboardMetrics();
            } else {
                throw new Error(response.error || 'Error cargando ingresos');
            }

        } catch (error) {
            console.error('Error loading ingresos:', error);
            uiManager.showToast('Error cargando ingresos: ' + error.message, 'error');
        } finally {
            this.isLoading = false;
            // Hide global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'none';
        }
    }

    /**
     * Load dashboard metrics
     */
    async loadDashboardMetrics() {
        try {
            const response = await ingresosRequests.getIngresosSummary(this.currentFilters);
            
            if (response.success) {
                const metrics = response.data;
                ingresosUI.updateDashboardMetrics(metrics.estadisticas_mes || {});
            }
        } catch (error) {
            console.error('Error loading dashboard metrics:', error);
            // Don't show error for metrics as it's not critical
        }
    }

    /**
     * Load catalog data for forms
     */
    async loadCatalogData() {
        if (this.catalogData) {
            return this.catalogData;
        }

        try {
            const response = await ingresosRequests.getCatalogData();
            
            if (response.success) {
                this.catalogData = response.data;
                
                // Populate provider filter
                ingresosUI.populateProveedorFilter(this.catalogData.proveedores);
                
                return this.catalogData;
            } else {
                throw new Error('Error cargando datos del catálogo');
            }
        } catch (error) {
            console.error('Error loading catalog data:', error);
            throw error;
        }
    }

    /**
     * Get current filter values from the UI
     */
    getFilterValues() {
        return {
            fecha_inicio: document.getElementById('fechaInicioFilter')?.value || null,
            fecha_fin: document.getElementById('fechaFinFilter')?.value || null,
            id_proveedor: document.getElementById('proveedorFilter')?.value || null
        };
    }

    /**
     * Apply filters and reload data
     */
    async applyFilters() {
        await this.loadIngresos();
    }

    /**
     * Show create ingreso modal
     */
    async showCreateIngresoModal() {
        await ingresosUI.showCreateIngresoModal();
    }

    /**
     * Save ingreso from form
     */
    async saveIngreso() {
        try {
            const form = document.getElementById('ingreso-form');
            if (!form) {
                throw new Error('Formulario no encontrado');
            }

            // Get form data
            const formData = new FormData(form);
            const ingresoData = this.parseIngresoFormData(formData);

            // Validate form
            const validation = this.validateIngresoData(ingresoData);
            if (!validation.isValid) {
                uiManager.showToast(validation.errors.join('<br>'), 'error');
                return;
            }

            // Show global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'flex';

            const response = await ingresosRequests.createIngreso(ingresoData);
            
            if (response.success) {
                uiManager.showToast('Ingreso registrado exitosamente', 'success');
                uiManager.hideModal('ingreso-modal');
                await this.loadIngresos();
            } else {
                if (response.errors && Array.isArray(response.errors)) {
                    uiManager.showToast(response.errors.join('<br>'), 'error');
                } else {
                    throw new Error(response.error || 'Error al registrar ingreso');
                }
            }

        } catch (error) {
            console.error('Error saving ingreso:', error);
            uiManager.showToast('Error al registrar ingreso: ' + error.message, 'error');
        } finally {
            // Hide global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'none';
        }
    }

    /**
     * Parse ingreso form data
     * @param {FormData} formData - Form data
     * @returns {Object} - Parsed ingreso data
     */
    parseIngresoFormData(formData) {
        const ingresoData = {
            id_proveedor: parseInt(formData.get('id_proveedor')),
            id_almacen_destino: parseInt(formData.get('id_almacen_destino')),
            comentario: formData.get('comentario') || '',
            materiales: []
        };

        // Parse materials
        const materialsContainer = document.getElementById('materials-container');
        if (materialsContainer) {
            const materialRows = materialsContainer.querySelectorAll('.material-row');
            
            materialRows.forEach(row => {
                const materialSelect = row.querySelector('select[name*="[id_material]"]');
                const cantidadInput = row.querySelector('input[name*="[cantidad]"]');
                
                if (materialSelect && cantidadInput && materialSelect.value && cantidadInput.value) {
                    ingresoData.materiales.push({
                        id_material: parseInt(materialSelect.value),
                        cantidad: parseFloat(cantidadInput.value)
                    });
                }
            });
        }

        return ingresoData;
    }

    /**
     * Validate ingreso data
     * @param {Object} ingresoData - Ingreso data to validate
     * @returns {Object} - Validation result
     */
    validateIngresoData(ingresoData) {
        const errors = [];

        if (!ingresoData.id_proveedor) {
            errors.push('Debe seleccionar un proveedor');
        }

        if (!ingresoData.id_almacen_destino) {
            errors.push('Debe seleccionar un almacén destino');
        }

        if (!ingresoData.materiales || ingresoData.materiales.length === 0) {
            errors.push('Debe incluir al menos un material');
        } else {
            // Validate materials
            const materialIds = [];
            ingresoData.materiales.forEach((material, index) => {
                if (!material.id_material) {
                    errors.push(`Material ${index + 1}: Debe seleccionar un material`);
                }
                if (!material.cantidad || material.cantidad <= 0) {
                    errors.push(`Material ${index + 1}: La cantidad debe ser mayor a 0`);
                }
                
                // Check for duplicates
                if (materialIds.includes(material.id_material)) {
                    errors.push(`Material ${index + 1}: No se pueden incluir materiales duplicados`);
                }
                materialIds.push(material.id_material);
            });
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * View ingreso details
     * @param {number} ingresoId - ID of the ingreso to view
     */
    async viewIngreso(ingresoId) {
        try {
            // Show global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'flex';

            const response = await ingresosRequests.getIngreso(ingresoId);
            
            if (response.success) {
                ingresosUI.showIngresoDetailsModal(response.data);
            } else {
                throw new Error(response.error || 'Ingreso no encontrado');
            }

        } catch (error) {
            console.error('Error viewing ingreso:', error);
            uiManager.showToast('Error al cargar detalles del ingreso: ' + error.message, 'error');
        } finally {
            // Hide global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'none';
        }
    }

    /**
     * Print ingreso
     * @param {number} ingresoId - ID of the ingreso to print
     */
    async printIngreso(ingresoId) {
        try {
            // For now, just get the details and open print dialog
            const response = await ingresosRequests.getIngreso(ingresoId);
            
            if (response.success) {
                const ingreso = response.data;
                const printWindow = window.open('', '_blank');
                
                const printContent = this.generatePrintContent(ingreso);
                printWindow.document.write(printContent);
                printWindow.document.close();
                printWindow.print();
            } else {
                throw new Error(response.error || 'Ingreso no encontrado');
            }

        } catch (error) {
            console.error('Error printing ingreso:', error);
            uiManager.showToast('Error al imprimir ingreso: ' + error.message, 'error');
        }
    }

    /**
     * Generate print content
     * @param {Object} ingreso - Ingreso data
     * @returns {string} - HTML content for printing
     */
    generatePrintContent(ingreso) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Ingreso #${ingreso.id_movimiento}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
                    .materials-table { width: 100%; border-collapse: collapse; }
                    .materials-table th, .materials-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    .materials-table th { background-color: #f2f2f2; }
                    @media print { .no-print { display: none; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>COPAPI - Sistema de Inventarios</h1>
                    <h2>Comprobante de Ingreso #${ingreso.id_movimiento}</h2>
                </div>
                
                <div class="info-grid">
                    <div><strong>Fecha:</strong> ${new Date(ingreso.fecha).toLocaleString('es-ES')}</div>
                    <div><strong>Proveedor:</strong> ${ingreso.nombre_proveedor || 'N/A'}</div>
                    <div><strong>Almacén Destino:</strong> ${ingreso.almacen_destino || 'N/A'}</div>
                    <div><strong>Usuario:</strong> ${ingreso.usuario_registra || 'Sistema'}</div>
                </div>
                
                ${ingreso.comentario ? `<div style="margin-bottom: 20px;"><strong>Comentario:</strong><br>${ingreso.comentario}</div>` : ''}
                
                <h3>Materiales Ingresados</h3>
                <table class="materials-table">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Material</th>
                            <th>Descripción</th>
                            <th>Cantidad</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ingreso.materiales && ingreso.materiales.map(material => `
                            <tr>
                                <td>${material.codigo}</td>
                                <td>${material.nombre_material}</td>
                                <td>${material.descripcion || ''}</td>
                                <td>${material.cantidad}</td>
                            </tr>
                        `).join('') || '<tr><td colspan="4" style="text-align: center;">No hay materiales registrados</td></tr>'}
                    </tbody>
                </table>
                
                <div style="margin-top: 40px; text-align: center;">
                    <p>Documento generado el ${new Date().toLocaleString('es-ES')}</p>
                </div>
            </body>
            </html>
        `;
    }

    /**
     * Export ingresos to CSV
     */
    async exportIngresos() {
        try {
            // Show global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'flex';

            const filters = this.getFilterValues();
            const blob = await ingresosRequests.exportIngresos(filters);
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `ingresos_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            uiManager.showToast('Ingresos exportados exitosamente', 'success');

        } catch (error) {
            console.error('Error exporting ingresos:', error);
            uiManager.showToast('Error al exportar ingresos: ' + error.message, 'error');
        } finally {
            // Hide global loading
            const loadingEl = document.getElementById('loading');
            if (loadingEl) loadingEl.style.display = 'none';
        }
    }

    /**
     * Initialize the ingresos manager
     */
    async init() {
        try {
            // Load catalog data
            await this.loadCatalogData();
            
            // Initialize UI event listeners
            ingresosUI.initEventListeners(this);
            
            // Load initial data
            await this.loadIngresos();

        } catch (error) {
            console.error('Error initializing ingresos manager:', error);
            uiManager.showToast('Error inicializando módulo de ingresos', 'error');
        }
    }
}

// Global instance
export const ingresosManager = new IngresosManager();

// Make it globally available for onclick handlers
window.ingresosManager = ingresosManager;
window.ingresosUI = ingresosUI;
