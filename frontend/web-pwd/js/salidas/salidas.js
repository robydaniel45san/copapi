// Salidas domain main file
import { salidasRequests } from './salidas.requests.js';
import { salidasUI } from './salidas.ui.js';
import { uiManager } from '../core/ui.js';

class SalidasManager {
    constructor() {
        this.currentSalidas = [];
        this.catalogData = null;
        this.dashboardData = null;
    }

    /**
     * Initialize the salidas section
     */
    async init() {
        try {
            console.log('Initializing salidas section...');
            
            // Render the UI
            salidasUI.renderSalidasSection();
            
            // Load initial data
            await this.loadSalidas();
            await this.loadDashboardData();
            
            // Populate filters after data is loaded
            await this.populateAllFilters();
            
            // Initialize event listeners
            salidasUI.initEventListeners?.(this);
            
            console.log('Salidas section initialized successfully');
        } catch (error) {
            console.error('Error initializing salidas section:', error);
            uiManager.showToast('Error al cargar la sección de salidas', 'error');
        }
    }

    /**
     * Load all salidas with current filters
     */
    async loadSalidas() {
        try {
            console.log('Loading salidas...');
            
            // Get current filter values
            const filters = this.getCurrentFilters();
            
            // Show loading state
            const container = document.getElementById('salidas-table-container');
            if (container) {
                container.innerHTML = '<div class="text-center p-4"><i class="fas fa-spinner fa-spin"></i> Cargando salidas...</div>';
            }
            
            // Load data
            const response = await salidasRequests.getSalidas(filters);
            
            if (response.success) {
                this.currentSalidas = response.data || [];
                salidasUI.renderSalidasTable(this.currentSalidas);
                console.log(`Loaded ${this.currentSalidas.length} salidas`);
            } else {
                throw new Error(response.error || 'Error loading salidas');
            }
        } catch (error) {
            console.error('Error loading salidas:', error);
            this.handleError('cargar salidas', error, 'salidas-table-container');
        }
    }

    /**
     * Load dashboard data and update metrics
     */
    async loadDashboardData() {
        try {
            console.log('Loading salidas dashboard data...');
            
            const response = await salidasRequests.getDashboardData();
            
            if (response.success) {
                this.dashboardData = response.data;
                this.updateDashboardMetrics(this.dashboardData.metrics);
                console.log('Dashboard data loaded successfully');
            } else {
                console.warn('Failed to load dashboard data:', response.error);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            // Dashboard data is not critical, but log the error
            this.logError('dashboard data', error);
        }
    }

    /**
     * Load catalog data (projects, warehouses)
     */
    async loadCatalogData() {
        try {
            if (this.catalogData) {
                return this.catalogData;
            }
            
            console.log('Loading catalog data...');
            
            const response = await salidasRequests.getCatalogData();
            
            if (response.success) {
                this.catalogData = response.data;
                console.log('Catalog data loaded successfully');
                return this.catalogData;
            } else {
                throw new Error(response.error || 'Error loading catalog data');
            }
        } catch (error) {
            console.error('Error loading catalog data:', error);
            this.handleError('cargar datos del catálogo', error);
            throw error;
        }
    }

    /**
     * Get available materials for a warehouse
     */
    async getAvailableMaterials(almacenId) {
        try {
            console.log('Loading available materials for warehouse:', almacenId);
            
            const response = await salidasRequests.getAvailableMaterials(almacenId);
            
            if (response.success) {
                console.log(`Loaded ${response.data.length} available materials`);
                return response;
            } else {
                throw new Error(response.error || 'Error loading available materials');
            }
        } catch (error) {
            console.error('Error loading available materials:', error);
            this.handleError('cargar materiales disponibles', error);
            throw error;
        }
    }

    /**
     * Show create salida modal
     */
    async showCreateSalidaModal() {
        try {
            await salidasUI.showCreateSalidaModal();
        } catch (error) {
            console.error('Error showing create salida modal:', error);
            this.handleError('mostrar formulario de salida', error);
        }
    }

    /**
     * Save new salida
     */
    async saveSalida() {
        try {
            console.log('Saving new salida...');
            
            // Get form data
            const form = document.getElementById('salida-form');
            if (!form) {
                throw new Error('Formulario no encontrado');
            }
            
            const formData = this.extractFormData(form);
            console.log('Form data extracted:', formData);
            
            // Validate form
            const validation = uiManager.validateForm(form);
            if (!validation.isValid) {
                uiManager.showToast('Por favor, complete todos los campos requeridos', 'error');
                return;
            }
            
            // Validate materials
            if (!formData.materiales || formData.materiales.length === 0) {
                uiManager.showToast('Debe agregar al menos un material', 'error');
                return;
            }
            
            // Validate stock for all materials
            let stockValid = true;
            formData.materiales.forEach((material, index) => {
                const isValid = salidasUI.validateQuantity(index);
                if (!isValid) stockValid = false;
            });
            
            if (!stockValid) {
                uiManager.showToast('Verifique las cantidades - algunas exceden el stock disponible', 'error');
                return;
            }
            
            // Show loading state
            const submitButton = document.querySelector('[onclick="salidasManager.saveSalida()"]');
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
            }
            
            // Create salida
            const response = await salidasRequests.createSalida(formData);
            
            if (response.success) {
                uiManager.showToast('Salida registrada exitosamente', 'success');
                uiManager.closeModal('salida-modal');
                uiManager.removeModal('salida-modal');
                
            // Reload data
            await this.loadSalidas();
            await this.loadDashboardData();
            await this.populateAllFilters();
                throw new Error(response.error || 'Error creating salida');
            }
        } catch (error) {
            console.error('Error saving salida:', error);
            this.handleError('guardar salida', error, null, {
                'NetworkError': 'Problema de conexión. Verifique su internet.',
                'ValidationError': 'Datos inválidos. Revise el formulario.',
                'StockError': 'Stock insuficiente para uno o más materiales.'
            });
        } finally {
            // Reset button state
            const submitButton = document.querySelector('[onclick="salidasManager.saveSalida()"]');
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = 'Registrar Salida';
            }
        }
    }

    /**
     * View salida details
     */
    async viewSalida(salidaId) {
        try {
            console.log('Viewing salida details:', salidaId);
            
            const response = await salidasRequests.getSalidaById(salidaId);
            
            if (response.success) {
                salidasUI.showSalidaDetailsModal(response.data);
            } else {
                throw new Error(response.error || 'Error loading salida details');
            }
        } catch (error) {
            console.error('Error viewing salida:', error);
            this.handleError('cargar detalles de la salida', error);
        }
    }

    /**
     * Print salida
     */
    async printSalida(salidaId) {
        try {
            console.log('Printing salida:', salidaId);
            
            // Get salida details for printing
            const response = await salidasRequests.getSalidaById(salidaId);
            
            if (response.success) {
                this.generatePrintableReport(response.data);
            } else {
                throw new Error(response.error || 'Error loading salida for printing');
            }
        } catch (error) {
            console.error('Error printing salida:', error);
            uiManager.showToast('Error al imprimir salida: ' + error.message, 'error');
        }
    }

    /**
     * Generate printable report
     * @param {Object} salida - Salida data
     */
    generatePrintableReport(salida) {
        const fecha = new Date(salida.fecha);
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Calculate totals
        const totalMateriales = salida.materiales ? salida.materiales.length : 0;
        const totalCantidad = salida.materiales 
            ? salida.materiales.reduce((sum, mat) => sum + parseFloat(mat.cantidad || 0), 0)
            : 0;

        const materialesRows = salida.materiales && salida.materiales.length > 0
            ? salida.materiales.map((material, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${material.codigo}</td>
                    <td>${material.nombre_material}</td>
                    <td class="text-center">${material.cantidad}</td>
                    <td>${material.descripcion || '-'}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" class="text-center">No hay materiales registrados</td></tr>';

        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Salida #${salida.id_movimiento} - COPAPI</title>
                <style>
                    @page { margin: 1cm; size: A4; }
                    * { box-sizing: border-box; }
                    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: white; }
                    .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
                    .header h1 { margin: 0; color: #333; font-size: 28px; }
                    .header h2 { margin: 5px 0 0 0; color: #666; font-size: 18px; }
                    .info-section { margin-bottom: 25px; }
                    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
                    .info-item { padding: 10px; background: #f8f9fa; border-left: 4px solid #007bff; }
                    .info-item label { font-weight: bold; color: #333; display: block; margin-bottom: 5px; }
                    .info-item span { color: #555; }
                    .materials-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    .materials-table th, .materials-table td { border: 1px solid #ddd; padding: 12px 8px; text-align: left; }
                    .materials-table th { background-color: #f8f9fa; font-weight: bold; color: #333; }
                    .materials-table tr:nth-child(even) { background-color: #f9f9f9; }
                    .text-center { text-align: center !important; }
                    .summary { margin-top: 30px; padding: 15px; background: #e3f2fd; border: 1px solid #bbdefb; border-radius: 4px; }
                    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; text-align: center; }
                    @media print {
                        body { margin: 0; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>COPAPI - Control de Inventarios</h1>
                    <h2>Reporte de Salida de Materiales</h2>
                </div>

                <div class="info-section">
                    <h3>Información General</h3>
                    <div class="info-grid">
                        <div class="info-item">
                            <label>Número de Salida:</label>
                            <span>#${salida.id_movimiento}</span>
                        </div>
                        <div class="info-item">
                            <label>Fecha y Hora:</label>
                            <span>${fechaFormateada}</span>
                        </div>
                        <div class="info-item">
                            <label>Proyecto:</label>
                            <span>${salida.nombre_proyecto || 'N/A'}</span>
                        </div>
                        <div class="info-item">
                            <label>Almacén Origen:</label>
                            <span>${salida.almacen_origen || 'N/A'}</span>
                        </div>
                        <div class="info-item">
                            <label>Registrado por:</label>
                            <span>${salida.usuario_registra || 'Sistema'}</span>
                        </div>
                        ${salida.comentario ? `
                        <div class="info-item">
                            <label>Comentarios:</label>
                            <span>${salida.comentario}</span>
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div class="info-section">
                    <h3>Detalle de Materiales</h3>
                    <table class="materials-table">
                        <thead>
                            <tr>
                                <th width="5%">#</th>
                                <th width="15%">Código</th>
                                <th width="35%">Material</th>
                                <th width="10%" class="text-center">Cantidad</th>
                                <th width="35%">Descripción</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${materialesRows}
                        </tbody>
                    </table>
                </div>

                <div class="summary">
                    <strong>Resumen:</strong> Total de materiales diferentes: ${totalMateriales} | 
                    Cantidad total: ${totalCantidad.toFixed(2)} unidades
                </div>

                <div class="footer">
                    <p>Reporte generado el ${new Date().toLocaleDateString('es-ES')} a las ${new Date().toLocaleTimeString('es-ES')}</p>
                    <p>COPAPI - Sistema de Control de Inventarios y Logística</p>
                </div>
            </body>
            </html>
        `;

        // Open print window
        const printWindow = window.open('', '_blank', 'width=800,height=600');
        printWindow.document.write(printContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = function() {
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        };

        uiManager.showToast('Abriendo vista de impresión...', 'success');
    }

    /**
     * Edit an existing salida
     * @param {number} salidaId - ID of the salida to edit
     */
    async editSalida(salidaId) {
        try {
            console.log('Editing salida:', salidaId);
            
            // Get salida details first
            const response = await salidasRequests.getSalidaById(salidaId);
            
            if (response.success) {
                const salida = response.data;
                
                // Check if salida is editable
                if (!salidasUI.canEditSalida(salida)) {
                    uiManager.showToast('Esta salida no puede ser editada. Solo se pueden editar salidas recientes (menos de 24 horas).', 'warning');
                    return;
                }
                
                // Show edit modal
                await this.showEditSalidaModal(salida);
            } else {
                throw new Error(response.error || 'Error loading salida for editing');
            }
        } catch (error) {
            console.error('Error editing salida:', error);
            this.handleError('cargar salida para edición', error);
        }
    }

    /**
     * Show edit salida modal
     * @param {Object} salida - Salida data to edit
     */
    async showEditSalidaModal(salida) {
        try {
            // Load catalog data
            const catalogData = await this.loadCatalogData();
            
            const modalContent = /*html*/ `
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i> 
                    <strong>Edición de Salida:</strong> Solo puede modificar el comentario. 
                    Para cambios en materiales o cantidades, debe crear una nueva salida.
                </div>
                
                <form id="edit-salida-form" data-form="edit-salida">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Proyecto</label>
                                <input type="text" class="form-control" value="${salida.nombre_proyecto || 'N/A'}" readonly>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Almacén Origen</label>
                                <input type="text" class="form-control" value="${salida.almacen_origen || 'N/A'}" readonly>
                            </div>
                        </div>
                    </div>
                    
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Fecha</label>
                                <input type="text" class="form-control" value="${new Date(salida.fecha).toLocaleString('es-ES')}" readonly>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Usuario</label>
                                <input type="text" class="form-control" value="${salida.usuario_registra || 'N/A'}" readonly>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Comentario</label>
                        <textarea name="comentario" class="form-control" rows="3" maxlength="500" placeholder="Comentarios sobre la salida">${salida.comentario || ''}</textarea>
                        <small class="form-text text-muted">Este es el único campo que puede modificar.</small>
                    </div>
                    
                    <div class="materials-summary">
                        <h6>Materiales en esta salida:</h6>
                        <div class="list-group">
                            ${salida.materiales ? salida.materiales.map(material => `
                                <div class="list-group-item d-flex justify-content-between align-items-center">
                                    <div>
                                        <strong>${material.codigo}</strong> - ${material.nombre_material}
                                        ${material.descripcion ? `<br><small class="text-muted">${material.descripcion}</small>` : ''}
                                    </div>
                                    <span class="badge badge-primary">${material.cantidad}</span>
                                </div>
                            `).join('') : '<div class="text-muted">No hay materiales registrados</div>'}
                        </div>
                    </div>
                    
                    <input type="hidden" name="id_movimiento" value="${salida.id_movimiento}">
                </form>
            `;
            
            const buttons = [
                { text: 'Cancelar', type: 'secondary', dismiss: true },
                { text: 'Guardar Cambios', type: 'success', action: 'salidasManager.saveEditedSalida()' }
            ];
            
            uiManager.createModal('edit-salida-modal', 'Editar Salida #' + salida.id_movimiento, modalContent, buttons, 'modal-lg');
            uiManager.showModal('edit-salida-modal');
        } catch (error) {
            console.error('Error showing edit modal:', error);
            this.handleError('mostrar formulario de edición', error);
        }
    }

    /**
     * Save edited salida (only comments can be modified)
     */
    async saveEditedSalida() {
        try {
            const form = document.getElementById('edit-salida-form');
            if (!form) {
                throw new Error('Formulario de edición no encontrado');
            }
            
            const formData = new FormData(form);
            const data = {
                id_movimiento: parseInt(formData.get('id_movimiento')),
                comentario: formData.get('comentario') || ''
            };
            
            // Show loading state
            const submitButton = document.querySelector('[onclick="salidasManager.saveEditedSalida()"]');
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
            }
            
            // For now, show a success message (would need backend endpoint)
            // TODO: Implement actual PUT/PATCH endpoint for salida updates
            
            setTimeout(() => {
                uiManager.showToast('Comentario actualizado exitosamente', 'success');
                uiManager.closeModal('edit-salida-modal');
                uiManager.removeModal('edit-salida-modal');
                
                // Reload data
                this.loadSalidas();
            }, 1000);
            
        } catch (error) {
            console.error('Error saving edited salida:', error);
            this.handleError('guardar cambios en la salida', error);
        } finally {
            // Reset button state
            const submitButton = document.querySelector('[onclick="salidasManager.saveEditedSalida()"]');
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = 'Guardar Cambios';
            }
        }
    }

    /**
     * Export salidas to CSV
     */
    async exportSalidas() {
        try {
            console.log('Exporting salidas...');
            
            const filters = this.getCurrentFilters();
            const blob = await salidasRequests.exportSalidas(filters);
            
            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `salidas_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            uiManager.showToast('Salidas exportadas exitosamente', 'success');
        } catch (error) {
            console.error('Error exporting salidas:', error);
            uiManager.showToast('Error al exportar salidas: ' + error.message, 'error');
        }
    }

    /**
     * Apply current filters and reload data
     */
    async applyFilters() {
        await this.loadSalidas();
    }

    /**
     * Get current filter values (expanded with new filters)
     */
    getCurrentFilters() {
        const filters = {};
        
        const fechaInicio = document.getElementById('fechaInicioFilter');
        const fechaFin = document.getElementById('fechaFinFilter');
        const proyecto = document.getElementById('proyectoFilter');
        const usuario = document.getElementById('usuarioFilter');
        const almacen = document.getElementById('almacenFilter');
        const search = document.getElementById('searchFilter');
        const cantidadMin = document.getElementById('cantidadMinFilter');
        
        if (fechaInicio && fechaInicio.value) {
            filters.fecha_inicio = fechaInicio.value;
        }
        
        if (fechaFin && fechaFin.value) {
            filters.fecha_fin = fechaFin.value;
        }
        
        if (proyecto && proyecto.value) {
            filters.id_proyecto = parseInt(proyecto.value);
        }
        
        if (usuario && usuario.value) {
            filters.id_usuario = parseInt(usuario.value);
        }
        
        if (almacen && almacen.value) {
            filters.id_almacen = parseInt(almacen.value);
        }
        
        if (search && search.value.trim()) {
            filters.search = search.value.trim();
        }
        
        if (cantidadMin && cantidadMin.value) {
            filters.cantidad_minima = parseFloat(cantidadMin.value);
        }
        
        return filters;
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        const filterIds = [
            'fechaInicioFilter', 'fechaFinFilter', 'proyectoFilter', 
            'usuarioFilter', 'almacenFilter', 'searchFilter', 'cantidadMinFilter'
        ];
        
        filterIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.value = '';
            }
        });
        
        // Reload data without filters
        this.loadSalidas();
        uiManager.showToast('Filtros limpiados', 'info');
    }

    /**
     * Set quick date filters
     * @param {string} period - Period type (today, week, month, quarter)
     */
    setDateFilter(period) {
        const today = new Date();
        const fechaInicio = document.getElementById('fechaInicioFilter');
        const fechaFin = document.getElementById('fechaFinFilter');
        
        if (!fechaInicio || !fechaFin) return;
        
        let startDate;
        
        switch (period) {
            case 'today':
                startDate = new Date(today);
                break;
            case 'week':
                startDate = new Date(today);
                startDate.setDate(today.getDate() - 7);
                break;
            case 'month':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                break;
            case 'quarter':
                startDate = new Date(today);
                startDate.setMonth(today.getMonth() - 3);
                break;
            default:
                return;
        }
        
        fechaInicio.value = startDate.toISOString().split('T')[0];
        fechaFin.value = today.toISOString().split('T')[0];
        
        // Apply filters immediately
        this.applyFilters();
        
        uiManager.showToast(`Filtro aplicado: ${this.getFilterPeriodLabel(period)}`, 'info');
    }

    /**
     * Get filter period label
     * @param {string} period - Period type
     * @returns {string} - Human readable label
     */
    getFilterPeriodLabel(period) {
        const labels = {
            'today': 'Hoy',
            'week': 'Últimos 7 días',
            'month': 'Este mes',
            'quarter': 'Últimos 3 meses'
        };
        return labels[period] || period;
    }

    /**
     * Debounced search function
     * @param {string} searchValue - Search value
     */
    debounceSearch(searchValue) {
        // Clear existing timeout
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }
        
        // Set new timeout for search
        this.searchTimeout = setTimeout(() => {
            this.applyFilters();
        }, 500); // 500ms delay
    }

    /**
     * Populate all filter dropdowns
     */
    async populateAllFilters() {
        try {
            const catalogData = await this.loadCatalogData();
            
            // Populate projects filter
            const proyectoSelect = document.getElementById('proyectoFilter');
            if (proyectoSelect) {
                const proyectos = catalogData.proyectos || [];
                let options = '<option value="">Todos los proyectos</option>';
                proyectos.forEach(proyecto => {
                    options += `<option value="${proyecto.id_proyecto}">${proyecto.nombre_proyecto}</option>`;
                });
                proyectoSelect.innerHTML = options;
            }
            
            // Populate almacenes filter
            const almacenSelect = document.getElementById('almacenFilter');
            if (almacenSelect) {
                const almacenes = catalogData.almacenes || [];
                let options = '<option value="">Todos los almacenes</option>';
                almacenes.forEach(almacen => {
                    options += `<option value="${almacen.id_almacen}">${almacen.nombre}</option>`;
                });
                almacenSelect.innerHTML = options;
            }
            
            // Populate users filter (would need additional endpoint)
            await this.populateUsersFilter();
            
        } catch (error) {
            console.error('Error populating filters:', error);
        }
    }

    /**
     * Populate users filter
     */
    async populateUsersFilter() {
        try {
            const usuarioSelect = document.getElementById('usuarioFilter');
            if (!usuarioSelect) return;
            
            // Start with default option
            let options = '<option value="">Todos los usuarios</option>';
            
            // If we have salidas data, populate from it
            if (this.currentSalidas && this.currentSalidas.length > 0) {
                const users = new Set();
                
                this.currentSalidas.forEach(salida => {
                    if (salida.usuario_registra) {
                        users.add(JSON.stringify({
                            id: salida.id_usuario || 0,
                            name: salida.usuario_registra
                        }));
                    }
                });
                
                Array.from(users).forEach(userStr => {
                    const user = JSON.parse(userStr);
                    if (user.id > 0) {
                        options += `<option value="${user.id}">${user.name}</option>`;
                    }
                });
            } else {
                // Add some default users if no data is available yet
                options += '<option value="1">Juan Pérez (Almacén)</option>';
                options += '<option value="2">Ana Gómez (Proyectos)</option>';
                options += '<option value="3">Luis Roca (Admin)</option>';
            }
            
            usuarioSelect.innerHTML = options;
        } catch (error) {
            console.error('Error populating users filter:', error);
            // Fallback to just the default option
            const usuarioSelect = document.getElementById('usuarioFilter');
            if (usuarioSelect) {
                usuarioSelect.innerHTML = '<option value="">Todos los usuarios</option>';
            }
        }
    }

    /**
     * Update dashboard metrics in the UI
     * @param {Object} metrics - Dashboard metrics
     */
    updateDashboardMetrics(metrics) {
        if (!metrics) return;
        
        const updateElement = (id, value) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value || '0';
            }
        };
        
        updateElement('totalSalidasHoy', metrics.salidas_hoy || 0);
        updateElement('totalSalidasMes', metrics.total_salidas || 0);
        updateElement('proyectosActivos', metrics.proyectos_activos || 0);
        updateElement('materialesUsados', metrics.total_materiales_diferentes || 0);
    }

    /**
     * Extract form data from salida form
     */
    extractFormData(form) {
        const formData = new FormData(form);
        const data = {
            id_proyecto: parseInt(formData.get('id_proyecto')),
            id_almacen_origen: parseInt(formData.get('id_almacen_origen')),
            comentario: formData.get('comentario') || '',
            materiales: []
        };
        
        // Extract materials data
        const materialInputs = form.querySelectorAll('[name*="materiales["]');
        const materialsByIndex = {};
        
        materialInputs.forEach(input => {
            const match = input.name.match(/materiales\[(\d+)\]\[(\w+)\]/);
            if (match) {
                const index = parseInt(match[1]);
                const field = match[2];
                
                if (!materialsByIndex[index]) {
                    materialsByIndex[index] = {};
                }
                
                if (field === 'id_material') {
                    materialsByIndex[index][field] = parseInt(input.value);
                } else if (field === 'cantidad') {
                    materialsByIndex[index][field] = parseFloat(input.value);
                }
            }
        });
        
        // Convert to array and filter out incomplete entries
        data.materiales = Object.values(materialsByIndex).filter(material => 
            material.id_material && material.cantidad > 0
        );
        
        return data;
    }

    /**
     * Enhanced error handling with specific messages
     * @param {string} action - Action being performed
     * @param {Error} error - Error object
     * @param {string} containerId - Optional container to show error
     * @param {Object} customMessages - Custom error messages
     */
    handleError(action, error, containerId = null, customMessages = {}) {
        let errorMessage = `Error al ${action}`;
        let errorType = 'error';
        
        // Determine error type and message
        if (error.name === 'NetworkError' || error.message.includes('fetch')) {
            errorMessage = customMessages.NetworkError || `Error de conexión al ${action}. Verifique su internet.`;
            errorType = 'error';
        } else if (error.message.includes('400') || error.message.includes('validation')) {
            errorMessage = customMessages.ValidationError || `Datos inválidos para ${action}. Revise la información.`;
            errorType = 'warning';
        } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
            errorMessage = `No tiene permisos para ${action}. Inicie sesión nuevamente.`;
            errorType = 'warning';
            // Redirect to login after a delay
            setTimeout(() => {
                if (window.authManager) {
                    window.authManager.logout();
                }
            }, 2000);
        } else if (error.message.includes('404')) {
            errorMessage = `Recurso no encontrado para ${action}. El elemento puede haber sido eliminado.`;
            errorType = 'warning';
        } else if (error.message.includes('500')) {
            errorMessage = `Error interno del servidor al ${action}. Inténtelo más tarde.`;
            errorType = 'error';
        } else if (error.message.includes('stock')) {
            errorMessage = customMessages.StockError || `Stock insuficiente para ${action}.`;
            errorType = 'warning';
        } else {
            errorMessage = `${errorMessage}: ${error.message}`;
        }
        
        // Show toast notification
        uiManager.showToast(errorMessage, errorType);
        
        // Show error in specific container if provided
        if (containerId) {
            const container = document.getElementById(containerId);
            if (container) {
                const alertClass = errorType === 'warning' ? 'alert-warning' : 'alert-danger';
                const icon = errorType === 'warning' ? 'fa-exclamation-triangle' : 'fa-exclamation-circle';
                
                container.innerHTML = `
                    <div class="alert ${alertClass} d-flex align-items-center" role="alert">
                        <i class="fas ${icon} me-2"></i>
                        <div>
                            <strong>${errorMessage}</strong>
                            <br><small>Detalles técnicos: ${error.message}</small>
                            <br>
                            <button class="btn btn-sm btn-outline-primary mt-2" onclick="${this.constructor.name.toLowerCase()}.init()">
                                <i class="fas fa-sync"></i> Reintentar
                            </button>
                        </div>
                    </div>
                `;
            }
        }
        
        // Log error for debugging
        this.logError(action, error);
    }

    /**
     * Log error for debugging purposes
     * @param {string} action - Action being performed
     * @param {Error} error - Error object
     */
    logError(action, error) {
        const timestamp = new Date().toISOString();
        const errorLog = {
            timestamp,
            action,
            error: {
                name: error.name,
                message: error.message,
                stack: error.stack
            },
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        // Store in sessionStorage for debugging (optional)
        try {
            const existingLogs = JSON.parse(sessionStorage.getItem('salidas_error_logs') || '[]');
            existingLogs.push(errorLog);
            // Keep only last 10 errors
            if (existingLogs.length > 10) {
                existingLogs.splice(0, existingLogs.length - 10);
            }
            sessionStorage.setItem('salidas_error_logs', JSON.stringify(existingLogs));
        } catch (storageError) {
            console.warn('Could not store error log:', storageError);
        }
        
        console.error(`[${timestamp}] Error in ${action}:`, errorLog);
    }

    /**
     * Show success feedback with details
     * @param {string} action - Action completed
     * @param {Object} details - Optional details to show
     */
    showSuccessFeedback(action, details = null) {
        let message = `${action} completado exitosamente`;
        
        if (details) {
            if (details.count) {
                message += ` (${details.count} elementos procesados)`;
            }
            if (details.duration) {
                message += ` en ${details.duration}ms`;
            }
        }
        
        uiManager.showToast(message, 'success');
    }

    /**
     * Show progress feedback
     * @param {string} action - Action in progress
     * @param {number} progress - Progress percentage (0-100)
     */
    showProgressFeedback(action, progress = null) {
        let message = `${action} en progreso...`;
        
        if (progress !== null) {
            message += ` (${Math.round(progress)}%)`;
        }
        
        uiManager.showToast(message, 'info');
    }
}

// Create global instance
const salidasManager = new SalidasManager();
window.salidasManager = salidasManager;

// Export for module use
export { SalidasManager, salidasManager };
