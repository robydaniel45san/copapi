// UI functions for ingresos domain
import { uiManager } from '../core/ui.js';

export const ingresosUI = {
    /**
     * Renders the entire ingresos section.
     */
    renderIngresosSection() {
        const ingresosSection = document.getElementById('ingress');
        if (!ingresosSection) {
            console.error('Ingresos section not found.');
            return;
        }

        ingresosSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Gestión de Ingresos</h2>
                <div class="section-actions">
                    <button onclick="ingresosManager.showCreateIngresoModal()" class="btn btn-primary" title="Registrar nuevo ingreso" aria-label="Registrar nuevo ingreso">
                        <i class="fas fa-plus"></i> Nuevo Ingreso
                    </button>
                    <button onclick="ingresosManager.exportIngresos()" class="btn btn-secondary" title="Exportar ingresos a CSV" aria-label="Exportar ingresos">
                        <i class="fas fa-download"></i> Exportar
                    </button>
                </div>
            </div>
            
            <!-- Dashboard cards -->
            <div class="dashboard-cards mb-4">
                <div class="row">
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-truck-loading"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="totalIngresosHoy">0</div>
                                <div class="metric-label">Ingresos Hoy</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-calendar-month"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="totalIngresosMes">0</div>
                                <div class="metric-label">Ingresos Este Mes</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-truck"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="proveedoresActivos">0</div>
                                <div class="metric-label">Proveedores Activos</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-boxes"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="materialesIngresados">0</div>
                                <div class="metric-label">Materiales Diferentes</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Filters section -->
            <div class="filters-section mb-3">
                <div class="row">
                    <div class="col-md-3">
                        <label class="form-label">Fecha Inicio</label>
                        <input type="date" id="fechaInicioFilter" class="form-control" title="Filtrar desde fecha">
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Fecha Fin</label>
                        <input type="date" id="fechaFinFilter" class="form-control" title="Filtrar hasta fecha">
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Proveedor</label>
                        <select id="proveedorFilter" class="form-control" title="Filtrar por proveedor">
                            <option value="">Todos los proveedores</option>
                        </select>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">&nbsp;</label>
                        <button onclick="ingresosManager.loadIngresos()" class="btn btn-secondary w-100" title="Aplicar filtros">
                            <i class="fas fa-search"></i> Filtrar
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="ingresos-table-container" class="ingresos-container">
                <!-- Ingresos cards will be loaded here -->
            </div>
        `;
    },

    /**
     * Render ingresos as cards
     * @param {Array} ingresos - Array of ingreso objects
     */
    renderIngresosTable(ingresos) {
        const container = document.getElementById('ingresos-table-container');
        if (!container) {
            console.error('Ingresos table container not found');
            return;
        }

        if (!ingresos || ingresos.length === 0) {
            container.innerHTML = '<div class="alert alert-info">No hay ingresos disponibles con los filtros seleccionados</div>';
            return;
        }

        // Render as cards instead of table
        const cardsHtml = /*html*/ `
            <div class="ingresos-grid">
                ${ingresos.map(ingreso => this.renderIngresoCard(ingreso)).join('')}
            </div>
        `;

        container.innerHTML = cardsHtml;

        // Add event listeners to action buttons
        this.addCardEventListeners(container);
    },

    /**
     * Render a single ingreso card
     * @param {Object} ingreso - Ingreso data
     * @returns {string} - HTML string for the card
     */
    renderIngresoCard(ingreso) {
        const fecha = new Date(ingreso.fecha);
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
        const horaFormateada = fecha.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });

        return /*html*/ `
            <div class="ingreso-card" data-id="${ingreso.id_movimiento}">
                <div class="card-header">
                    <div class="card-header-content">
                        <h3><i class="fas fa-truck-loading"></i>Ingreso #${ingreso.id_movimiento}</h3>
                        <div class="card-date">
                            <span class="date">${fechaFormateada}</span>
                            <span class="time">${horaFormateada}</span>
                        </div>
                    </div>
                </div>
                <div class="card-content">
                    <div class="ingreso-info">
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-truck"></i>
                                <span>Proveedor</span>
                            </div>
                            <div class="info-value">${ingreso.nombre_proveedor || 'N/A'}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-warehouse"></i>
                                <span>Almacén Destino</span>
                            </div>
                            <div class="info-value">${ingreso.almacen_destino || 'N/A'}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-boxes"></i>
                                <span>Materiales</span>
                            </div>
                            <div class="info-value">
                                <span class="badge badge-primary">${ingreso.total_materiales || 0}</span>
                            </div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-user"></i>
                                <span>Registrado por</span>
                            </div>
                            <div class="info-value">${ingreso.usuario_registra || 'Sistema'}</div>
                        </div>
                        ${ingreso.comentario ? `
                        <div class="info-row full-width">
                            <div class="info-label">
                                <i class="fas fa-comment"></i>
                                <span>Comentario</span>
                            </div>
                            <div class="info-value comment">${ingreso.comentario}</div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-sm btn-info" onclick="ingresosManager.viewIngreso(${ingreso.id_movimiento})" title="Ver detalles">
                        <i class="fas fa-eye"></i> Detalles
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="ingresosManager.printIngreso(${ingreso.id_movimiento})" title="Imprimir">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Add event listeners to card elements
     * @param {Element} container - Container element
     */
    addCardEventListeners(container) {
        // Make cards clickable (excluding action buttons)
        const cards = container.querySelectorAll('.ingreso-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                // Don't trigger if clicking on action buttons
                if (e.target.closest('.card-actions')) {
                    return;
                }
                
                const ingresoId = parseInt(card.dataset.id);
                if (ingresoId) {
                    window.ingresosManager.viewIngreso(ingresoId);
                }
            });
        });
    },

    /**
     * Show create ingreso modal
     */
    async showCreateIngresoModal() {
        // Load catalog data first
        try {
            const catalogData = await window.ingresosManager.loadCatalogData();
            
            const modalContent = /*html*/ `
                <form id="ingreso-form" data-form="ingreso">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Proveedor *</label>
                                <select name="id_proveedor" class="form-control" required data-label="Proveedor">
                                    <option value="">Seleccionar proveedor</option>
                                    ${catalogData.proveedores.map(p => 
                                        `<option value="${p.id_proveedor}">${p.nombre_proveedor}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Almacén Destino *</label>
                                <select name="id_almacen_destino" class="form-control" required data-label="Almacén">
                                    <option value="">Seleccionar almacén</option>
                                    ${catalogData.almacenes.map(a => 
                                        `<option value="${a.id_almacen}">${a.nombre} - ${a.ubicacion || ''}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Comentario</label>
                        <textarea name="comentario" class="form-control" rows="2" maxlength="500" placeholder="Comentarios adicionales sobre el ingreso"></textarea>
                    </div>

                    <hr>
                    
                    <div class="materials-section">
                        <div class="section-header d-flex justify-content-between align-items-center mb-3">
                            <h5>Materiales</h5>
                            <button type="button" class="btn btn-sm btn-success" onclick="ingresosUI.addMaterialRow()">
                                <i class="fas fa-plus"></i> Agregar Material
                            </button>
                        </div>
                        
                        <div id="materials-container">
                            <!-- Material rows will be added here -->
                        </div>
                    </div>
                </form>
            `;

            const buttons = [
                { text: 'Cancelar', type: 'secondary', dismiss: true },
                { text: 'Registrar Ingreso', type: 'success', action: 'ingresosManager.saveIngreso()' }
            ];

            uiManager.createModal('ingreso-modal', 'Nuevo Ingreso de Materiales', modalContent, buttons, 'modal-lg');
            uiManager.showModal('ingreso-modal');
            
            // Add initial material row
            this.addMaterialRow(catalogData.materiales);

        } catch (error) {
            console.error('Error loading catalog data:', error);
            uiManager.showToast('Error al cargar datos del formulario', 'error');
        }
    },

    /**
     * Add a new material row to the form
     * @param {Array} materiales - Available materials
     */
    addMaterialRow(materiales = []) {
        const container = document.getElementById('materials-container');
        if (!container) return;

        const rowIndex = container.children.length;
        
        const rowHtml = /*html*/ `
            <div class="material-row mb-3 p-3 border rounded" data-row="${rowIndex}">
                <div class="row">
                    <div class="col-md-6">
                        <label class="form-label">Material *</label>
                        <select name="materiales[${rowIndex}][id_material]" class="form-control" required>
                            <option value="">Seleccionar material</option>
                            ${materiales.map(m => 
                                `<option value="${m.id_material}">${m.codigo} - ${m.nombre_material}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Cantidad *</label>
                        <input type="number" name="materiales[${rowIndex}][cantidad]" class="form-control" required min="0.01" step="0.01" placeholder="0.00">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">&nbsp;</label>
                        <button type="button" class="btn btn-danger btn-sm w-100" onclick="ingresosUI.removeMaterialRow(${rowIndex})" ${rowIndex === 0 ? 'disabled' : ''}>
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', rowHtml);
    },

    /**
     * Remove a material row from the form
     * @param {number} rowIndex - Index of the row to remove
     */
    removeMaterialRow(rowIndex) {
        const row = document.querySelector(`[data-row="${rowIndex}"]`);
        if (row) {
            row.remove();
        }
        
        // Update remaining row indices
        this.updateMaterialRowIndices();
    },

    /**
     * Update material row indices after removal
     */
    updateMaterialRowIndices() {
        const rows = document.querySelectorAll('.material-row');
        rows.forEach((row, index) => {
            row.setAttribute('data-row', index);
            
            const selects = row.querySelectorAll('select');
            const inputs = row.querySelectorAll('input');
            const buttons = row.querySelectorAll('button[onclick*="removeMaterialRow"]');
            
            selects.forEach(select => {
                const name = select.getAttribute('name');
                if (name && name.includes('[')) {
                    select.setAttribute('name', name.replace(/\[\d+\]/, `[${index}]`));
                }
            });
            
            inputs.forEach(input => {
                const name = input.getAttribute('name');
                if (name && name.includes('[')) {
                    input.setAttribute('name', name.replace(/\[\d+\]/, `[${index}]`));
                }
            });
            
            buttons.forEach(button => {
                button.setAttribute('onclick', `ingresosUI.removeMaterialRow(${index})`);
                button.disabled = index === 0; // First row can't be removed
            });
        });
    },

    /**
     * Show ingreso details modal
     * @param {Object} ingreso - Ingreso data with details
     */
    showIngresoDetailsModal(ingreso) {
        if (!ingreso) return;

        const fecha = new Date(ingreso.fecha);
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        });
        const horaFormateada = fecha.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const modalContent = /*html*/ `
            <div class="ingreso-details">
                <!-- Información básica -->
                <div class="details-section mb-4">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-hashtag"></i>
                                    <span>ID Movimiento</span>
                                </div>
                                <div class="detail-value">#${ingreso.id_movimiento}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-calendar-alt"></i>
                                    <span>Fecha y Hora</span>
                                </div>
                                <div class="detail-value">
                                    <div>${fechaFormateada}</div>
                                    <div class="text-muted small">${horaFormateada}</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-truck"></i>
                                    <span>Proveedor</span>
                                </div>
                                <div class="detail-value">${ingreso.nombre_proveedor || 'N/A'}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-warehouse"></i>
                                    <span>Almacén Destino</span>
                                </div>
                                <div class="detail-value">${ingreso.almacen_destino || 'N/A'}</div>
                            </div>
                        </div>
                        <div class="col-md-12">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-user"></i>
                                    <span>Registrado por</span>
                                </div>
                                <div class="detail-value">${ingreso.usuario_registra || 'Sistema'}</div>
                            </div>
                        </div>
                        ${ingreso.comentario ? `
                        <div class="col-md-12">
                            <div class="detail-item">
                                <div class="detail-label">
                                    <i class="fas fa-comment"></i>
                                    <span>Comentario</span>
                                </div>
                                <div class="detail-value">
                                    <div class="comment-box">${ingreso.comentario}</div>
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                
                <!-- Materiales -->
                <div class="materials-section">
                    <div class="section-title">
                        <i class="fas fa-boxes"></i>
                        <span>Materiales Ingresados</span>
                        ${ingreso.materiales ? `<span class="badge badge-primary ms-2">${ingreso.materiales.length}</span>` : ''}
                    </div>
                    
                    ${ingreso.materiales && ingreso.materiales.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th width="15%">Código</th>
                                    <th width="35%">Material</th>
                                    <th width="35%">Descripción</th>
                                    <th width="15%" class="text-center">Cantidad</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${ingreso.materiales.map(material => `
                                    <tr>
                                        <td>
                                            <span class="material-code">${material.codigo || 'N/A'}</span>
                                        </td>
                                        <td>
                                            <div class="material-name">${material.nombre_material || 'Sin nombre'}</div>
                                        </td>
                                        <td>
                                            <div class="material-desc">${material.descripcion || 'Sin descripción'}</div>
                                        </td>
                                        <td class="text-center">
                                            <span class="badge bg-primary">${material.cantidad || 0}</span>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    ` : `
                    <div class="no-materials">
                        <i class="fas fa-box-open"></i>
                        <p>No hay materiales registrados para este ingreso</p>
                    </div>
                    `}
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true, icon: 'times' },
            { text: 'Imprimir', type: 'primary', action: `ingresosManager.printIngreso(${ingreso.id_movimiento})`, icon: 'print' }
        ];

        // Remove existing modal if it exists
        uiManager.removeModal('ingreso-details-modal');
        
        uiManager.createModal('ingreso-details-modal', `Detalle de Ingreso #${ingreso.id_movimiento}`, modalContent, buttons, 'modal-lg');
        uiManager.showModal('ingreso-details-modal');
    },

    /**
     * Update dashboard metrics with animation
     * @param {Object} metrics - Dashboard metrics data
     */
    updateDashboardMetrics(metrics) {
        if (!metrics) return;

        const elements = {
            totalIngresosHoy: document.getElementById('totalIngresosHoy'),
            totalIngresosMes: document.getElementById('totalIngresosMes'), 
            proveedoresActivos: document.getElementById('proveedoresActivos'),
            materialesIngresados: document.getElementById('materialesIngresados')
        };

        // Update each metric with animation
        this.animateMetric(elements.totalIngresosHoy, metrics.ingresos_hoy || 0);
        this.animateMetric(elements.totalIngresosMes, metrics.total_ingresos || 0);
        this.animateMetric(elements.proveedoresActivos, metrics.proveedores_activos || 0);
        this.animateMetric(elements.materialesIngresados, metrics.total_materiales_diferentes || 0);
    },

    /**
     * Animate metric value change
     * @param {Element} element - Target element
     * @param {number} targetValue - Target value to animate to
     */
    animateMetric(element, targetValue) {
        if (!element) return;

        const currentValue = parseInt(element.textContent) || 0;
        const duration = 1000; // 1 second
        const steps = 30;
        const stepValue = (targetValue - currentValue) / steps;
        const stepDuration = duration / steps;

        let currentStep = 0;
        
        // Add loading state
        element.classList.add('loading');
        
        const timer = setInterval(() => {
            currentStep++;
            const newValue = Math.round(currentValue + (stepValue * currentStep));
            
            if (currentStep >= steps) {
                element.textContent = targetValue;
                element.classList.remove('loading');
                clearInterval(timer);
            } else {
                element.textContent = newValue;
            }
        }, stepDuration);
    },

    /**
     * Initialize event listeners for ingresos UI
     * @param {Object} managerInstance - The IngresosManager instance
     */
    initEventListeners(managerInstance) {
        // Date filters
        const fechaInicioFilter = document.getElementById('fechaInicioFilter');
        const fechaFinFilter = document.getElementById('fechaFinFilter');
        
        if (fechaInicioFilter) {
            fechaInicioFilter.addEventListener('change', () => {
                managerInstance.applyFilters();
            });
        }
        
        if (fechaFinFilter) {
            fechaFinFilter.addEventListener('change', () => {
                managerInstance.applyFilters();
            });
        }
        
        // Provider filter
        const proveedorFilter = document.getElementById('proveedorFilter');
        if (proveedorFilter) {
            proveedorFilter.addEventListener('change', () => {
                managerInstance.applyFilters();
            });
        }
    },

    /**
     * Populate provider filter dropdown
     * @param {Array} proveedores - Array of provider objects
     */
    populateProveedorFilter(proveedores) {
        const select = document.getElementById('proveedorFilter');
        if (!select || !proveedores) return;

        // Keep the "all providers" option and add providers
        let options = '<option value="">Todos los proveedores</option>';
        proveedores.forEach(proveedor => {
            options += `<option value="${proveedor.id_proveedor}">${proveedor.nombre_proveedor}</option>`;
        });
        
        select.innerHTML = options;
    }
};
