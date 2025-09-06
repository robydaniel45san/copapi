// UI functions for salidas domain
import { uiManager } from '../core/ui.js';

export const salidasUI = {
    /**
     * Renders the entire salidas section.
     */
    renderSalidasSection() {
        const salidasSection = document.getElementById('egress');
        if (!salidasSection) {
            console.error('Salidas section not found.');
            return;
        }

        salidasSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Gestión de Salidas</h2>
                <div class="section-actions">
                    <button onclick="salidasManager.showCreateSalidaModal()" class="btn btn-primary" title="Registrar nueva salida" aria-label="Registrar nueva salida">
                        <i class="fas fa-plus"></i> Nueva Salida
                    </button>
                    <button onclick="salidasManager.exportSalidas()" class="btn btn-secondary" title="Exportar salidas a CSV" aria-label="Exportar salidas">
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
                                <i class="fas fa-sign-out-alt"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="totalSalidasHoy">0</div>
                                <div class="metric-label">Salidas Hoy</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-calendar-month"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="totalSalidasMes">0</div>
                                <div class="metric-label">Salidas Este Mes</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-project-diagram"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="proyectosActivos">0</div>
                                <div class="metric-label">Proyectos Activos</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="metric-card">
                            <div class="metric-icon">
                                <i class="fas fa-boxes"></i>
                            </div>
                            <div class="metric-content">
                                <div class="metric-value" id="materialesUsados">0</div>
                                <div class="metric-label">Materiales Diferentes</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Filters section -->
            <div class="filters-section mb-3">
                <div class="card">
                    <div class="card-header">
                        <h6 class="mb-0">
                            <button class="btn btn-link p-0" type="button" data-bs-toggle="collapse" data-target="#filtersCollapse" aria-expanded="true">
                                <i class="fas fa-filter"></i> Filtros de Búsqueda
                                <i class="fas fa-chevron-down ms-2"></i>
                            </button>
                        </h6>
                    </div>
                    <div id="filtersCollapse" class="collapse show">
                        <div class="card-body">
                            <!-- Basic filters row -->
                            <div class="row mb-3">
                                <div class="col-md-3">
                                    <label class="form-label">Fecha Inicio</label>
                                    <input type="date" id="fechaInicioFilter" class="form-control" title="Filtrar desde fecha" onchange="salidasManager.applyFilters()">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Fecha Fin</label>
                                    <input type="date" id="fechaFinFilter" class="form-control" title="Filtrar hasta fecha" onchange="salidasManager.applyFilters()">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Proyecto</label>
                                    <select id="proyectoFilter" class="form-control" title="Filtrar por proyecto" onchange="salidasManager.applyFilters()">
                                        <option value="">Todos los proyectos</option>
                                    </select>
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Usuario</label>
                                    <select id="usuarioFilter" class="form-control" title="Filtrar por usuario" onchange="salidasManager.applyFilters()">
                                        <option value="">Todos los usuarios</option>
                                    </select>
                                </div>
                            </div>
                            
                            <!-- Advanced filters row -->
                            <div class="row mb-3">
                                <div class="col-md-4">
                                    <label class="form-label">Búsqueda General</label>
                                    <input type="text" id="searchFilter" class="form-control" placeholder="Buscar por ID, comentario, material..." oninput="salidasManager.debounceSearch(this.value)" title="Buscar en salidas">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Almacén</label>
                                    <select id="almacenFilter" class="form-control" title="Filtrar por almacén" onchange="salidasManager.applyFilters()">
                                        <option value="">Todos los almacenes</option>
                                    </select>
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Cantidad Mínima</label>
                                    <input type="number" id="cantidadMinFilter" class="form-control" placeholder="0" min="0" step="0.01" onchange="salidasManager.applyFilters()" title="Filtrar por cantidad mínima de materiales">
                                </div>
                                <div class="col-md-2">
                                    <label class="form-label">&nbsp;</label>
                                    <div class="btn-group w-100">
                                        <button onclick="salidasManager.applyFilters()" class="btn btn-primary" title="Aplicar filtros">
                                            <i class="fas fa-search"></i>
                                        </button>
                                        <button onclick="salidasManager.clearFilters()" class="btn btn-outline-secondary" title="Limpiar filtros">
                                            <i class="fas fa-times"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Quick date filters -->
                            <div class="row">
                                <div class="col-md-12">
                                    <label class="form-label">Filtros Rápidos</label>
                                    <div class="btn-group" role="group">
                                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="salidasManager.setDateFilter('today')">
                                            Hoy
                                        </button>
                                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="salidasManager.setDateFilter('week')">
                                            Esta Semana
                                        </button>
                                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="salidasManager.setDateFilter('month')">
                                            Este Mes
                                        </button>
                                        <button type="button" class="btn btn-sm btn-outline-primary" onclick="salidasManager.setDateFilter('quarter')">
                                            Últimos 3 Meses
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="salidas-table-container" class="salidas-container">
                <!-- Salidas cards will be loaded here -->
            </div>
        `;
        
        // Inicializar funcionalidad de colapso de filtros
        this.initializeFilterToggle();
    },

    /**
     * Render salidas as cards
     * @param {Array} salidas - Array of salida objects
     */
    renderSalidasTable(salidas) {
        const container = document.getElementById('salidas-table-container');
        if (!container) {
            console.error('Salidas table container not found');
            return;
        }

        if (!salidas || salidas.length === 0) {
            container.innerHTML = '<div class="alert alert-info">No hay salidas disponibles con los filtros seleccionados</div>';
            return;
        }

        // Render as cards instead of table
        const cardsHtml = /*html*/ `
            <div class="salidas-grid">
                ${salidas.map(salida => this.renderSalidaCard(salida)).join('')}
            </div>
        `;

        container.innerHTML = cardsHtml;

        // Add event listeners to action buttons
        this.addCardEventListeners(container);
    },

    /**
     * Render a single salida card
     * @param {Object} salida - Salida data
     * @returns {string} - HTML string for the card
     */
    renderSalidaCard(salida) {
        const fecha = new Date(salida.fecha);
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
            <div class="salida-card" data-id="${salida.id_movimiento}">
                <div class="card-header">
                    <div class="card-header-content">
                        <h3><i class="fas fa-sign-out-alt"></i>Salida #${salida.id_movimiento}</h3>
                        <div class="card-date">
                            <span class="date">${fechaFormateada}</span>
                            <span class="time">${horaFormateada}</span>
                        </div>
                    </div>
                </div>
                <div class="card-content">
                    <div class="salida-info">
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-project-diagram"></i>
                                <span>Proyecto</span>
                            </div>
                            <div class="info-value">${salida.nombre_proyecto || 'N/A'}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-warehouse"></i>
                                <span>Almacén Origen</span>
                            </div>
                            <div class="info-value">${salida.almacen_origen || 'N/A'}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-boxes"></i>
                                <span>Materiales</span>
                            </div>
                            <div class="info-value">
                                <span class="badge badge-danger">${salida.total_materiales || 0}</span>
                            </div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">
                                <i class="fas fa-user"></i>
                                <span>Registrado por</span>
                            </div>
                            <div class="info-value">${salida.usuario_registra || 'Sistema'}</div>
                        </div>
                        ${salida.comentario ? `
                        <div class="info-row full-width">
                            <div class="info-label">
                                <i class="fas fa-comment"></i>
                                <span>Comentario</span>
                            </div>
                            <div class="info-value comment">${salida.comentario}</div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-sm btn-info" onclick="salidasManager.viewSalida(${salida.id_movimiento})" title="Ver detalles">
                        <i class="fas fa-eye"></i> Detalles
                    </button>
                    ${this.canEditSalida(salida) ? `
                    <button class="btn btn-sm btn-warning" onclick="salidasManager.editSalida(${salida.id_movimiento})" title="Editar salida">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    ` : ''}
                    <button class="btn btn-sm btn-secondary" onclick="salidasManager.printSalida(${salida.id_movimiento})" title="Imprimir">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                </div>
            </div>
        `;
    },

    /**
     * Show salida details modal
     * @param {Object} salida - Salida data with details
     */
    showSalidaDetailsModal(salida) {
        if (!salida) {
            console.error('No salida data provided for details modal');
            return;
        }

        const fecha = new Date(salida.fecha);
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const materialesHtml = salida.materiales && salida.materiales.length > 0 
            ? salida.materiales.map(material => /*html*/ `
                <div class="material-detail-row">
                    <div class="material-info">
                        <div class="material-code">${material.codigo}</div>
                        <div class="material-name">${material.nombre_material}</div>
                        ${material.descripcion ? `<div class="material-description">${material.descripcion}</div>` : ''}
                    </div>
                    <div class="material-quantity">
                        <span class="quantity">${material.cantidad}</span>
                        <small class="text-muted">unidades</small>
                    </div>
                </div>
            `).join('')
            : '<div class="text-muted">No hay materiales registrados</div>';

        const modalContent = /*html*/ `
            <div class="salida-details">
                <div class="details-header">
                    <div class="row">
                        <div class="col-md-6">
                            <h5><i class="fas fa-sign-out-alt"></i> Salida #${salida.id_movimiento}</h5>
                            <p class="text-muted mb-0">${fechaFormateada}</p>
                        </div>
                        <div class="col-md-6 text-end">
                            <span class="badge badge-success">Completada</span>
                        </div>
                    </div>
                </div>
                
                <div class="details-body">
                    <div class="row mb-4">
                        <div class="col-md-6">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="fas fa-project-diagram"></i> Proyecto
                                </label>
                                <div class="info-value">${salida.nombre_proyecto || 'N/A'}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="fas fa-warehouse"></i> Almacén Origen
                                </label>
                                <div class="info-value">${salida.almacen_origen || 'N/A'}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="row mb-4">
                        <div class="col-md-12">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="fas fa-user"></i> Registrado por
                                </label>
                                <div class="info-value">${salida.usuario_registra || 'Sistema'}</div>
                            </div>
                        </div>
                    </div>
                    
                    ${salida.comentario ? `
                    <div class="row mb-4">
                        <div class="col-md-12">
                            <div class="info-group">
                                <label class="info-label">
                                    <i class="fas fa-comment"></i> Comentarios
                                </label>
                                <div class="info-value">${salida.comentario}</div>
                            </div>
                        </div>
                    </div>
                    ` : ''}
                    
                    <div class="materials-section">
                        <h6 class="section-title">
                            <i class="fas fa-boxes"></i> Materiales (${salida.materiales ? salida.materiales.length : 0})
                        </h6>
                        <div class="materials-list">
                            ${materialesHtml}
                        </div>
                    </div>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Imprimir', type: 'primary', action: `salidasManager.printSalida(${salida.id_movimiento})` },
            { text: 'Cerrar', type: 'secondary', dismiss: true }
        ];

        uiManager.createModal('salida-details-modal', 'Detalles de Salida', modalContent, buttons, 'modal-lg');
        uiManager.showModal('salida-details-modal');
    },

    /**
     * Add event listeners to card elements
     * @param {Element} container - Container element
     */
    addCardEventListeners(container) {
        // Make cards clickable (excluding action buttons)
        const cards = container.querySelectorAll('.salida-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                // Don't trigger if clicking on action buttons
                if (e.target.closest('.card-actions')) {
                    return;
                }
                
                const salidaId = parseInt(card.dataset.id);
                if (salidaId) {
                    window.salidasManager.viewSalida(salidaId);
                }
            });
        });
    },

    /**
     * Show create salida modal
     */
    async showCreateSalidaModal() {
        // Load catalog data first
        try {
            const catalogData = await window.salidasManager.loadCatalogData();
            
            const modalContent = /*html*/ `
                <form id="salida-form" data-form="salida">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Proyecto *</label>
                                <select name="id_proyecto" class="form-control" required data-label="Proyecto" onchange="salidasUI.updateValidationStatus()">
                                    <option value="">Seleccionar proyecto</option>
                                    ${catalogData.proyectos.map(p => 
                                        `<option value="${p.id_proyecto}">${p.nombre_proyecto}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="form-label">Almacén Origen *</label>
                                <select name="id_almacen_origen" class="form-control" required data-label="Almacén" onchange="salidasUI.onAlmacenChange(this.value); salidasUI.updateValidationStatus();">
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
                        <textarea name="comentario" class="form-control" rows="2" maxlength="500" placeholder="Comentarios adicionales sobre la salida"></textarea>
                    </div>

                    <hr>
                    
                    <div class="materials-section">
                        <div class="section-header d-flex justify-content-between align-items-center mb-3">
                            <h5>Materiales</h5>
                            <button type="button" class="btn btn-sm btn-success" onclick="salidasUI.addMaterialRow()" disabled id="add-material-btn">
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
                { text: 'Registrar Salida', type: 'success', action: 'salidasManager.saveSalida()' }
            ];

            uiManager.createModal('salida-modal', 'Nueva Salida de Materiales', modalContent, buttons, 'modal-lg');
            uiManager.showModal('salida-modal');

        } catch (error) {
            console.error('Error loading catalog data:', error);
            uiManager.showToast('Error al cargar datos del formulario', 'error');
        }
    },

    /**
     * Handle warehouse change to load available materials
     * @param {string} almacenId - Selected warehouse ID
     */
    async onAlmacenChange(almacenId) {
        const addButton = document.getElementById('add-material-btn');
        const materialsContainer = document.getElementById('materials-container');
        
        if (!almacenId) {
            addButton.disabled = true;
            materialsContainer.innerHTML = '';
            this.availableMaterials = [];
            return;
        }

        try {
            // Show loading state
            addButton.disabled = true;
            addButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';
            
            // Load available materials for the selected warehouse
            const response = await window.salidasManager.getAvailableMaterials(parseInt(almacenId));
            
            if (response.success) {
                this.availableMaterials = response.data || [];
                addButton.disabled = false;
                addButton.innerHTML = '<i class="fas fa-plus"></i> Agregar Material';
                
                // Clear existing materials and add first row
                materialsContainer.innerHTML = '';
                this.addMaterialRow();
                
                if (this.availableMaterials.length === 0) {
                    uiManager.showToast('No hay materiales con stock disponible en este almacén', 'warning');
                }
            } else {
                throw new Error(response.error || 'Error cargando materiales');
            }
        } catch (error) {
            console.error('Error loading materials:', error);
            uiManager.showToast('Error al cargar materiales disponibles', 'error');
            addButton.disabled = true;
            addButton.innerHTML = '<i class="fas fa-plus"></i> Agregar Material';
        }
    },

    /**
     * Validate entire form for duplicate materials and other business rules
     */
    validateForm() {
        const form = document.getElementById('salida-form');
        if (!form) return { isValid: false, errors: ['Formulario no encontrado'] };

        const errors = [];
        const warnings = [];

        // Basic form validation
        const proyecto = form.querySelector('[name="id_proyecto"]').value;
        const almacen = form.querySelector('[name="id_almacen_origen"]').value;

        if (!proyecto) errors.push('Debe seleccionar un proyecto');
        if (!almacen) errors.push('Debe seleccionar un almacén origen');

        // Get all materials
        const materialRows = form.querySelectorAll('.material-row');
        const selectedMaterials = new Map();
        let hasMaterials = false;

        materialRows.forEach((row, index) => {
            const materialSelect = row.querySelector('.material-select');
            const quantityInput = row.querySelector('.quantity-input');
            
            const materialId = materialSelect?.value;
            const quantity = parseFloat(quantityInput?.value) || 0;

            if (materialId && quantity > 0) {
                hasMaterials = true;
                
                // Check for duplicates
                if (selectedMaterials.has(materialId)) {
                    const previousQuantity = selectedMaterials.get(materialId);
                    selectedMaterials.set(materialId, previousQuantity + quantity);
                    warnings.push(`Material duplicado en fila ${index + 1}. Las cantidades se sumarán: ${previousQuantity + quantity}`);
                } else {
                    selectedMaterials.set(materialId, quantity);
                }

                // Validate stock for this material
                const material = this.availableMaterials.find(m => m.id_material == materialId);
                if (material) {
                    const totalQuantity = selectedMaterials.get(materialId);
                    if (totalQuantity > material.stock_disponible) {
                        errors.push(`Stock insuficiente para ${material.nombre_material}. Disponible: ${material.stock_disponible}, Solicitado: ${totalQuantity}`);
                    }
                }
            } else if (materialId && !quantity) {
                errors.push(`Falta cantidad para material en fila ${index + 1}`);
            } else if (!materialId && quantity) {
                errors.push(`Falta material para cantidad en fila ${index + 1}`);
            }
        });

        if (!hasMaterials) {
            errors.push('Debe agregar al menos un material con cantidad válida');
        }

        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            materialsCount: selectedMaterials.size,
            totalQuantity: Array.from(selectedMaterials.values()).reduce((sum, qty) => sum + qty, 0)
        };
    },

    /**
     * Update validation status in real time
     */
    updateValidationStatus() {
        const validation = this.validateForm();
        
        // Update submit button state
        const submitButton = document.querySelector('[onclick="salidasManager.saveSalida()"]');
        if (submitButton) {
            submitButton.disabled = !validation.isValid;
            submitButton.title = validation.isValid 
                ? 'Registrar salida' 
                : validation.errors.join('; ');
        }

        // Show validation summary
        this.showValidationSummary(validation);
    },

    /**
     * Show validation summary
     * @param {Object} validation - Validation results
     */
    showValidationSummary(validation) {
        let summaryContainer = document.getElementById('validation-summary');
        if (!summaryContainer) {
            // Create summary container if it doesn't exist
            const form = document.getElementById('salida-form');
            if (form) {
                summaryContainer = document.createElement('div');
                summaryContainer.id = 'validation-summary';
                summaryContainer.className = 'validation-summary mb-3';
                form.insertBefore(summaryContainer, form.firstChild);
            }
        }

        if (!summaryContainer) return;

        let summaryHtml = '';

        if (validation.errors.length > 0) {
            summaryHtml += `
                <div class="alert alert-danger">
                    <h6><i class="fas fa-exclamation-triangle"></i> Errores de validación:</h6>
                    <ul class="mb-0">
                        ${validation.errors.map(error => `<li>${error}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (validation.warnings.length > 0) {
            summaryHtml += `
                <div class="alert alert-warning">
                    <h6><i class="fas fa-exclamation-circle"></i> Advertencias:</h6>
                    <ul class="mb-0">
                        ${validation.warnings.map(warning => `<li>${warning}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (validation.isValid && validation.materialsCount > 0) {
            summaryHtml += `
                <div class="alert alert-success">
                    <i class="fas fa-check-circle"></i> 
                    Listo para registrar: ${validation.materialsCount} materiales diferentes, 
                    cantidad total: ${validation.totalQuantity.toFixed(2)}
                </div>
            `;
        }

        summaryContainer.innerHTML = summaryHtml;
    },

    /**
     * Add a new material row to the form
     */
    addMaterialRow() {
        const container = document.getElementById('materials-container');
        if (!container) return;

        const materiales = this.availableMaterials || [];
        if (materiales.length === 0) {
            uiManager.showToast('Seleccione un almacén primero para cargar materiales', 'warning');
            return;
        }

        const rowIndex = container.children.length;
        
        const rowHtml = /*html*/ `
            <div class="material-row mb-3 p-3 border rounded" data-row="${rowIndex}">
                <div class="row">
                    <div class="col-md-5">
                        <label class="form-label">Material *</label>
                        <select name="materiales[${rowIndex}][id_material]" class="form-control material-select" required onchange="salidasUI.onMaterialSelect(${rowIndex}, this.value); salidasUI.updateValidationStatus();">
                            <option value="">Seleccionar material</option>
                            ${materiales.map(m => 
                                `<option value="${m.id_material}" data-stock="${m.stock_disponible}">${m.codigo} - ${m.nombre_material} (Stock: ${m.stock_disponible})</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Cantidad *</label>
                        <input type="number" name="materiales[${rowIndex}][cantidad]" class="form-control quantity-input" required min="0.01" step="0.01" placeholder="0.00" onchange="salidasUI.validateQuantity(${rowIndex}); salidasUI.updateValidationStatus();" oninput="salidasUI.updateValidationStatus();">
                        <small class="stock-info text-muted"></small>
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">Stock Disp.</label>
                        <input type="text" class="form-control stock-display" readonly placeholder="0">
                    </div>
                    <div class="col-md-2">
                        <label class="form-label">&nbsp;</label>
                        <button type="button" class="btn btn-danger btn-sm w-100" onclick="salidasUI.removeMaterialRow(${rowIndex})" ${rowIndex === 0 ? 'disabled' : ''}>
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.insertAdjacentHTML('beforeend', rowHtml);
    },

    /**
     * Handle material selection to show stock info
     * @param {number} rowIndex - Row index
     * @param {string} materialId - Selected material ID
     */
    onMaterialSelect(rowIndex, materialId) {
        const row = document.querySelector(`[data-row="${rowIndex}"]`);
        if (!row) return;

        const stockDisplay = row.querySelector('.stock-display');
        const quantityInput = row.querySelector('.quantity-input');
        const stockInfo = row.querySelector('.stock-info');
        
        if (!materialId) {
            stockDisplay.value = '0';
            quantityInput.max = '';
            stockInfo.textContent = '';
            return;
        }

        // Find material data
        const material = this.availableMaterials.find(m => m.id_material == materialId);
        if (material) {
            const stock = material.stock_disponible || 0;
            stockDisplay.value = stock;
            quantityInput.max = stock;
            stockInfo.textContent = `Máximo disponible: ${stock}`;
            
            // Clear quantity when changing material
            quantityInput.value = '';
        }
    },

    /**
     * Validate quantity against available stock
     * @param {number} rowIndex - Row index
     */
    validateQuantity(rowIndex) {
        const row = document.querySelector(`[data-row="${rowIndex}"]`);
        if (!row) return;

        const materialSelect = row.querySelector('.material-select');
        const quantityInput = row.querySelector('.quantity-input');
        const stockInfo = row.querySelector('.stock-info');
        
        const materialId = materialSelect.value;
        const quantity = parseFloat(quantityInput.value) || 0;
        
        if (!materialId || quantity <= 0) return;

        // Find material data
        const material = this.availableMaterials.find(m => m.id_material == materialId);
        if (material) {
            const stock = material.stock_disponible || 0;
            
            if (quantity > stock) {
                quantityInput.classList.add('is-invalid');
                stockInfo.textContent = `¡Cantidad excede el stock disponible! Máximo: ${stock}`;
                stockInfo.classList.add('text-danger');
                return false;
            } else {
                quantityInput.classList.remove('is-invalid');
                quantityInput.classList.add('is-valid');
                stockInfo.textContent = `Stock después de salida: ${(stock - quantity).toFixed(2)}`;
                stockInfo.classList.remove('text-danger');
                stockInfo.classList.add('text-success');
                return true;
            }
        }
        
        return false;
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
        
        // Update validation after removing row
        this.updateValidationStatus();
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
                
                // Update onchange events
                if (select.classList.contains('material-select')) {
                    select.setAttribute('onchange', `salidasUI.onMaterialSelect(${index}, this.value); salidasUI.updateValidationStatus();`);
                }
            });
            
            inputs.forEach(input => {
                const name = input.getAttribute('name');
                if (name && name.includes('[')) {
                    input.setAttribute('name', name.replace(/\[\d+\]/, `[${index}]`));
                }
                
                // Update onchange events
                if (input.classList.contains('quantity-input')) {
                    input.setAttribute('onchange', `salidasUI.validateQuantity(${index}); salidasUI.updateValidationStatus();`);
                    input.setAttribute('oninput', `salidasUI.updateValidationStatus();`);
                }
            });
            
            buttons.forEach(button => {
                button.setAttribute('onclick', `salidasUI.removeMaterialRow(${index})`);
                button.disabled = index === 0; // First row can't be removed
            });
        });
    },

    /**
     * Determine if a salida can be edited based on business rules
     * @param {Object} salida - Salida data
     * @returns {boolean} - True if editable
     */
    canEditSalida(salida) {
        if (!salida || !salida.fecha) return false;
        
        // Check if the salida is recent (within last 24 hours)
        const salidaDate = new Date(salida.fecha);
        const now = new Date();
        const hoursDiff = Math.abs(now - salidaDate) / 36e5; // Convert to hours
        
        // Basic rules for editability:
        // 1. Must be within last 24 hours
        // 2. Must have proper user permissions (would need user role check)
        // 3. Cannot edit if there are related transactions (simplifying this for now)
        
        const isRecent = hoursDiff <= 24;
        const hasPermission = true; // TODO: Implement proper role checking
        
        return isRecent && hasPermission;
    },
    
    /**
     * Initialize filter toggle functionality
     */
    initializeFilterToggle() {
        const toggleButton = document.querySelector('[data-bs-toggle="collapse"][data-target="#filtersCollapse"]');
        const collapseTarget = document.getElementById('filtersCollapse');
        const chevronIcon = toggleButton?.querySelector('.fa-chevron-down');
        
        if (!toggleButton || !collapseTarget) return;
        
        // Remove any existing event listeners
        const newButton = toggleButton.cloneNode(true);
        toggleButton.parentNode.replaceChild(newButton, toggleButton);
        
        // Add click event listener
        newButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            const isExpanded = collapseTarget.classList.contains('show');
            
            if (isExpanded) {
                // Collapse
                collapseTarget.classList.remove('show');
                collapseTarget.style.display = 'none';
                this.setAttribute('aria-expanded', 'false');
                if (chevronIcon) {
                    chevronIcon.style.transform = 'rotate(0deg)';
                }
            } else {
                // Expand
                collapseTarget.classList.add('show');
                collapseTarget.style.display = 'block';
                this.setAttribute('aria-expanded', 'true');
                if (chevronIcon) {
                    chevronIcon.style.transform = 'rotate(180deg)';
                }
            }
        });
        
        // Update chevron icon on page load
        const updatedChevronIcon = newButton.querySelector('.fa-chevron-down');
        if (updatedChevronIcon && collapseTarget.classList.contains('show')) {
            updatedChevronIcon.style.transform = 'rotate(180deg)';
        }
    }
};

// Initialize available materials array
salidasUI.availableMaterials = [];
