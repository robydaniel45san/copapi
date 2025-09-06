// UI functions for inventory domain
export const inventoryUI = {
    /**
     * Renders the entire inventory section.
     */
    renderInventorySection() {
        const inventorySection = document.getElementById('inventory');
        if (!inventorySection) {
            console.error('Inventory section not found.');
            return;
        }

        inventorySection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2><i class="fas fa-boxes"></i> Control de Inventario</h2>
                <div class="section-actions">
                    <button onclick="inventoryManager.showIngressModal()" class="btn btn-success" title="Registrar ingreso de materiales" aria-label="Registrar ingreso de materiales">
                        <i class="fas fa-arrow-down"></i> Registrar Ingreso
                    </button>
                    <button onclick="inventoryManager.showEgressModal()" class="btn btn-warning" title="Registrar salida de materiales" aria-label="Registrar salida de materiales">
                        <i class="fas fa-arrow-up"></i> Registrar Salida
                    </button>
                    <button onclick="inventoryManager.showAdjustmentModal()" class="btn btn-info" title="Realizar ajuste de inventario" aria-label="Realizar ajuste de inventario">
                        <i class="fas fa-edit"></i> Ajustar Stock
                    </button>
                    <button onclick="inventoryManager.showLowStockAlert()" class="btn btn-danger" title="Ver materiales con stock bajo" aria-label="Ver materiales con stock bajo">
                        <i class="fas fa-exclamation-triangle"></i> Stock Bajo
                    </button>
                    <div class="dropdown">
                        <button class="btn btn-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="fas fa-download"></i> Exportar
                        </button>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="#" onclick="inventoryManager.exportReport('stock')"><i class="fas fa-file-csv"></i> Stock Actual</a></li>
                            <li><a class="dropdown-item" href="#" onclick="inventoryManager.exportReport('movements')"><i class="fas fa-file-csv"></i> Movimientos</a></li>
                            <li><a class="dropdown-item" href="#" onclick="inventoryManager.exportReport('low_stock')"><i class="fas fa-file-csv"></i> Stock Bajo</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- Dashboard de métricas -->
            <div id="inventory-dashboard" class="dashboard-cards mb-4">
                <!-- Dashboard será cargado aquí -->
            </div>
            
            <!-- Filtros avanzados -->
            <div class="filters-section">
                <div class="row">
                    <div class="col-md-3">
                        <div class="form-group">
                            <label class="form-label">Buscar material</label>
                            <input type="text" id="material-search" class="form-control" placeholder="Nombre o código...">
                        </div>
                    </div>
                    <div class="col-md-2">
                        <div class="form-group">
                            <label class="form-label">Almacén</label>
                            <select id="warehouse-filter" class="form-control">
                                <option value="">Todos</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-2">
                        <div class="form-group">
                            <label class="form-label">Estado</label>
                            <select id="stock-status-filter" class="form-control">
                                <option value="">Todos</option>
                                <option value="low">Stock Bajo</option>
                                <option value="ok">Stock Normal</option>
                                <option value="zero">Sin Stock</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-2">
                        <div class="form-group">
                            <label class="form-label">Vista</label>
                            <div class="btn-group" role="group">
                                <button type="button" class="btn btn-outline-primary active" id="table-view-btn" onclick="inventoryManager.switchView('table')">
                                    <i class="fas fa-table"></i>
                                </button>
                                <button type="button" class="btn btn-outline-primary" id="card-view-btn" onclick="inventoryManager.switchView('cards')">
                                    <i class="fas fa-th"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-3">
                        <div class="form-group">
                            <label class="form-label">&nbsp;</label>
                            <div class="d-flex gap-2">
                                <button onclick="inventoryManager.applyFilters()" class="btn btn-primary">
                                    <i class="fas fa-search"></i> Filtrar
                                </button>
                                <button onclick="inventoryManager.clearFilters()" class="btn btn-outline-secondary">
                                    <i class="fas fa-times"></i> Limpiar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="inventory-tabs">
                <button class="tab-btn active" data-tab="stock" onclick="inventoryManager.showTab('stock')" title="Ver stock actual" aria-label="Ver stock actual">Stock Actual</button>
                <button class="tab-btn" data-tab="movements" onclick="inventoryManager.showTab('movements')" title="Ver movimientos de inventario" aria-label="Ver movimientos de inventario">Movimientos</button>
                <button class="tab-btn" data-tab="reports" onclick="inventoryManager.showTab('reports')" title="Ver reportes" aria-label="Ver reportes">Reportes</button>
            </div>

            <div class="tab-content">
                <div id="stock" class="tab-pane active">
                    <div id="stock-container">
                        <div id="stock-table-container" class="table-container">
                            <!-- Stock table will be loaded here -->
                        </div>
                        <div id="stock-cards-container" class="cards-container d-none">
                            <!-- Stock cards will be loaded here -->
                        </div>
                    </div>
                </div>
                
                <div id="movements" class="tab-pane">
                    <div class="movements-filters mb-3">
                        <div class="row">
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label class="form-label">Fecha inicio</label>
                                    <input type="date" id="movement-date-start" class="form-control">
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label class="form-label">Fecha fin</label>
                                    <input type="date" id="movement-date-end" class="form-control">
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label class="form-label">Tipo de movimiento</label>
                                    <select id="movement-type-filter" class="form-control">
                                        <option value="">Todos</option>
                                        <option value="Ingreso por Compra">Ingreso por Compra</option>
                                        <option value="Salida a Proyecto">Salida a Proyecto</option>
                                        <option value="Ajuste de Inventario">Ajuste de Inventario</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label class="form-label">&nbsp;</label>
                                    <button onclick="inventoryManager.loadMovements()" class="btn btn-primary">
                                        <i class="fas fa-search"></i> Buscar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div id="movements-table-container" class="table-container">
                        <!-- Movements table will be loaded here -->
                    </div>
                </div>
                
                <div id="reports" class="tab-pane">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="card">
                                <div class="card-header">
                                    <h5><i class="fas fa-chart-bar"></i> Análisis de Stock</h5>
                                </div>
                                <div class="card-body">
                                    <p>Visualiza el análisis completo del inventario con gráficos y métricas.</p>
                                    <button onclick="inventoryManager.showStockAnalysis()" class="btn btn-primary">
                                        Ver Análisis
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card">
                                <div class="card-header">
                                    <h5><i class="fas fa-exclamation-triangle"></i> Alertas de Stock</h5>
                                </div>
                                <div class="card-body">
                                    <p>Revisa materiales con stock bajo y genera alertas automáticas.</p>
                                    <button onclick="inventoryManager.showLowStockReport()" class="btn btn-warning">
                                        Ver Alertas
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card">
                                <div class="card-header">
                                    <h5><i class="fas fa-chart-line"></i> Rotación de Inventarios</h5>
                                </div>
                                <div class="card-body">
                                    <p>Analiza la rotación y movimiento de materiales en el tiempo.</p>
                                    <button onclick="inventoryManager.showRotationAnalysis()" class="btn btn-info">
                                        Ver Rotación
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Cargar dashboard y datos iniciales
        this.loadDashboard();
        this.setupEventListeners();
    },

    /**
     * Render stock table
     * @param {Array} stockList - Array of stock objects
     */
    renderStockTable(stockList) {
        const container = document.getElementById('stock-table-container');
        if (!container) return;

        const columns = [
            { key: 'material_name', title: 'Material', sortable: true },
            { key: 'material_code', title: 'Código' },
            { 
                key: 'current_stock', 
                title: 'Stock Actual',
                render: (value, row) => `${value} ${row.unit || ''}`
            },
            { 
                key: 'minimum_stock', 
                title: 'Stock Mínimo',
                render: (value, row) => `${row.minimum_stock} ${row.unit || ''}`
            },
            {
                key: 'stock_status',
                title: 'Estado',
                render: (value, row) => {
                    const isLow = row.current_stock <= row.minimum_stock;
                    return `<span class="badge badge-${isLow ? 'danger' : 'success'}">${isLow ? 'BAJO' : 'OK'}</span>`;
                }
            },
            {
                key: 'average_cost',
                title: 'Costo Promedio',
                render: (value) => uiManager.formatCurrency(value || 0)
            },
            {
                key: 'total_value',
                title: 'Valor Total',
                render: (value, row) => uiManager.formatCurrency(row.total_value || 0)
            }
        ];

        const table = uiManager.createDataTable(stockList, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },

    /**
     * Show ingress modal
     * @param {Array} materials - List of materials for the dropdown
     */
    showIngressModal(materials) {
        const materialOptions = materials
            .filter(m => m.status === 'ACTIVE')
            .map(m => `<option value="${m.id}">${m.code} - ${m.name}</option>`)
            .join('');

        const modalContent = /*html*/ `
            <form id="ingress-form" data-form="ingress">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Material *</label>
                            <select name="material_id" class="form-control" required data-label="Material">
                                <option value="">Seleccionar material</option>
                                ${materialOptions}
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Cantidad *</label>
                            <input type="number" name="quantity" class="form-control" min="0.01" step="0.01" required data-label="Cantidad">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Costo Unitario *</label>
                            <input type="number" name="unit_cost" class="form-control" min="0.01" step="0.01" required data-label="Costo Unitario">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Fecha de Ingreso *</label>
                            <input type="date" name="ingress_date" class="form-control" required data-label="Fecha de Ingreso" value="${new Date().toISOString().split('T')[0]}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Proveedor *</label>
                            <input type="text" name="supplier" class="form-control" required data-label="Proveedor">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Número de Factura</label>
                            <input type="text" name="invoice_number" class="form-control">
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Observaciones</label>
                    <textarea name="observations" class="form-control" rows="3"></textarea>
                </div>
                <div class="alert alert-info">
                    <strong>Total:</strong> <span id="ingress-total">$0.00</span>
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: 'Registrar Ingreso', type: 'success', action: 'inventoryManager.saveIngress()' }
        ];

        uiManager.createModal('ingress-modal', 'Registrar Ingreso de Material', modalContent, buttons);
        uiManager.showModal('ingress-modal');

        const form = document.getElementById('ingress-form');
        const quantityInput = form.querySelector('[name="quantity"]');
        const unitCostInput = form.querySelector('[name="unit_cost"]');
        const totalSpan = document.getElementById('ingress-total');

        const calculateTotal = () => {
            const quantity = parseFloat(quantityInput.value) || 0;
            const unitCost = parseFloat(unitCostInput.value) || 0;
            const total = quantity * unitCost;
            totalSpan.textContent = uiManager.formatCurrency(total);
        };

        quantityInput.addEventListener('input', calculateTotal);
        unitCostInput.addEventListener('input', calculateTotal);
    },

    /**
     * Load and render dashboard metrics
     */
    async loadDashboard() {
        try {
            const response = await fetch('/api/inventory/dashboard', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            const result = await response.json();
            
            if (result.success) {
                this.renderDashboard(result.data);
                if (result.warning) {
                    uiManager.showToast(result.warning, 'warning');
                }
            } else {
                console.error('Error loading dashboard:', result.error);
            }
        } catch (error) {
            console.error('Error loading dashboard:', error);
        }
    },

    /**
     * Render dashboard metrics
     */
    renderDashboard(dashboardData) {
        const container = document.getElementById('inventory-dashboard');
        if (!container) return;

        const metrics = dashboardData.metrics || {};
        
        container.innerHTML = /*html*/ `
            <div class="row">
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon" style="background: linear-gradient(135deg, #2e7d32, #4caf50);">
                            <i class="fas fa-boxes"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value">${metrics.total_materials || 0}</div>
                            <div class="metric-label">Materiales con Stock</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon" style="background: linear-gradient(135deg, #1976d2, #2196f3);">
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value">${uiManager.formatCurrency(metrics.total_inventory_value || 0)}</div>
                            <div class="metric-label">Valor Total Inventario</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon" style="background: linear-gradient(135deg, #d32f2f, #f44336);">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value">${metrics.low_stock_count || 0}</div>
                            <div class="metric-label">Alertas Stock Bajo</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="metric-card">
                        <div class="metric-icon" style="background: linear-gradient(135deg, #7b1fa2, #9c27b0);">
                            <i class="fas fa-exchange-alt"></i>
                        </div>
                        <div class="metric-content">
                            <div class="metric-value">${metrics.total_movements_today || 0}</div>
                            <div class="metric-label">Movimientos Hoy</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners for filters and search
     */
    setupEventListeners() {
        // Búsqueda en tiempo real
        const searchInput = document.getElementById('material-search');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.filterStockTable(e.target.value);
                }, 300);
            });
        }
    },

    /**
     * Filter stock table based on search criteria
     */
    filterStockTable(searchTerm) {
        const table = document.querySelector('#stock-table-container table');
        if (!table) return;

        const rows = table.querySelectorAll('tbody tr');
        rows.forEach(row => {
            const materialName = row.cells[0]?.textContent?.toLowerCase() || '';
            const materialCode = row.cells[1]?.textContent?.toLowerCase() || '';
            const searchLower = searchTerm.toLowerCase();
            
            if (materialName.includes(searchLower) || materialCode.includes(searchLower)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    },

    /**
     * Show adjustment modal
     */
    showAdjustmentModal(materials = []) {
        const materialOptions = materials
            .filter(m => m.status === 'ACTIVE')
            .map(m => `<option value="${m.id}">${m.code} - ${m.name}</option>`)
            .join('');

        const modalContent = /*html*/ `
            <form id="adjustment-form" data-form="adjustment">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Material *</label>
                            <select name="material_id" class="form-control" required data-label="Material">
                                <option value="">Seleccionar material</option>
                                ${materialOptions}
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Almacén *</label>
                            <select name="almacen_id" class="form-control" required data-label="Almacén">
                                <option value="1">Almacén Principal</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Tipo de Ajuste *</label>
                            <select name="adjustment_type" class="form-control" required data-label="Tipo de Ajuste">
                                <option value="">Seleccionar tipo</option>
                                <option value="increase">Incrementar Stock</option>
                                <option value="decrease">Decrementar Stock</option>
                                <option value="set_value">Establecer Valor</option>
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Cantidad *</label>
                            <input type="number" name="quantity" class="form-control" min="0.01" step="0.01" required data-label="Cantidad">
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Motivo del Ajuste *</label>
                    <select name="reason" class="form-control" required data-label="Motivo">
                        <option value="">Seleccionar motivo</option>
                        <option value="Diferencia física">Diferencia en conteo físico</option>
                        <option value="Merma">Merma de materiales</option>
                        <option value="Daño">Materiales dañados</option>
                        <option value="Corrección">Corrección de error</option>
                        <option value="Otros">Otros</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Observaciones</label>
                    <textarea name="notes" class="form-control" rows="3" placeholder="Detalles adicionales del ajuste..."></textarea>
                </div>
                <div class="alert alert-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <strong>Importante:</strong> Los ajustes de inventario afectan directamente el stock disponible. Asegúrate de que la información sea correcta.
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: 'Realizar Ajuste', type: 'warning', action: 'inventoryManager.saveAdjustment()' }
        ];

        uiManager.createModal('adjustment-modal', 'Ajuste de Inventario', modalContent, buttons);
        uiManager.showModal('adjustment-modal');
    },

    /**
     * Render stock as cards
     */
    renderStockCards(stockList) {
        const container = document.getElementById('stock-cards-container');
        if (!container) return;

        const cardsHTML = stockList.map(item => {
            const isLow = item.current_stock <= item.minimum_stock;
            const statusClass = isLow ? 'danger' : 'success';
            const statusText = isLow ? 'BAJO' : 'OK';
            
            return /*html*/ `
                <div class="col-md-4 mb-3">
                    <div class="card stock-card h-100">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <h6 class="mb-0">${item.material_name}</h6>
                            <span class="badge badge-${statusClass}">${statusText}</span>
                        </div>
                        <div class="card-body">
                            <div class="stock-info mb-2">
                                <small class="text-muted">Código: ${item.material_code}</small>
                            </div>
                            <div class="stock-values">
                                <div class="d-flex justify-content-between mb-1">
                                    <span>Stock Actual:</span>
                                    <strong>${item.current_stock} ${item.unit || ''}</strong>
                                </div>
                                <div class="d-flex justify-content-between mb-1">
                                    <span>Stock Mínimo:</span>
                                    <span>${item.minimum_stock} ${item.unit || ''}</span>
                                </div>
                                <div class="d-flex justify-content-between">
                                    <span>Valor Total:</span>
                                    <span>${uiManager.formatCurrency(item.total_value || 0)}</span>
                                </div>
                            </div>
                        </div>
                        <div class="card-footer">
                            <small class="text-muted">Almacén: ${item.warehouse}</small>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `<div class="row">${cardsHTML}</div>`;
    },

    /**
     * Render movements table
     */
    renderMovementsTable(movements) {
        const container = document.getElementById('movements-table-container');
        if (!container) return;

        const columns = [
            { key: 'fecha', title: 'Fecha', render: (value) => uiManager.formatDateTime(value) },
            { key: 'tipo_movimiento', title: 'Tipo' },
            { key: 'nombre_material', title: 'Material' },
            { key: 'codigo', title: 'Código' },
            { 
                key: 'cantidad', 
                title: 'Cantidad',
                render: (value, row) => {
                    const sign = row.tipo_movimiento.includes('Salida') || (row.tipo_movimiento.includes('Ajuste') && value < 0) ? '-' : '+';
                    const colorClass = sign === '+' ? 'text-success' : 'text-danger';
                    return `<span class="${colorClass}">${sign}${Math.abs(value)}</span>`;
                }
            },
            { key: 'almacen', title: 'Almacén' },
            { key: 'usuario', title: 'Usuario' }
        ];

        const table = uiManager.createDataTable(movements, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },
     /* Show egress modal
     * @param {Array} materials - List of materials for the dropdown
     * @param {Array} projects - List of projects for the dropdown
     */
    showEgressModal(materials, projects) {
        const materialOptions = materials
            .filter(m => m.status === 'ACTIVE')
            .map(m => `<option value="${m.id}">${m.code} - ${m.name}</option>`)
            .join('');

        const projectOptions = projects
            .filter(p => p.status === 'ACTIVE')
            .map(p => `<option value="${p.id}">${p.code} - ${p.name}</option>`)
            .join('');

        const modalContent = /*html*/ `
            <form id="egress-form" data-form="egress">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Material *</label>
                            <select name="material_id" class="form-control" required data-label="Material" onchange="inventoryManager.updateAvailableStock(this.value)">
                                <option value="">Seleccione un material</option>
                                ${materialOptions}
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Cantidad *</label>
                            <input type="number" name="quantity" class="form-control" min="0.01" step="0.01" required data-label="Cantidad">
                            <small class="form-text text-muted">Stock disponible: <span id="available-stock">-</span></small>
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Proyecto</label>
                            <select name="project_id" class="form-control">
                                <option value="">Seleccione un proyecto</option>
                                ${projectOptions}
                            </select>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Responsable</label>
                            <input type="text" name="receiver_person" class="form-control">
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Observaciones</label>
                    <textarea name="observations" class="form-control" rows="3"></textarea>
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: 'Registrar Salida', type: 'warning', action: 'inventoryManager.saveEgress()' }
        ];

        uiManager.createModal('egress-modal', 'Registrar Salida de Material', modalContent, buttons);
        uiManager.showModal('egress-modal');
    },

    /**
     * Update available stock display in egress modal
     * @param {Array} stockList - Current stock list
     * @param {number} materialId - ID of the selected material
     */
    updateAvailableStock(stockList, materialId) {
        if (!materialId) {
            document.getElementById('available-stock').textContent = '-';
            return;
        }

        const stockItem = stockList.find(s => s.material_id == materialId);
        const availableStock = stockItem ? `${stockItem.current_stock || 0}` : '0';
        document.getElementById('available-stock').textContent = availableStock;
    },

    /**
     * Render ingress history table
     * @param {Array} ingressList - Array of ingress records
     */
    renderIngressTable(ingressList) {
        const container = document.getElementById('ingress-table-container');
        if (!container) return;

        const columns = [
            { key: 'ingress_date', title: 'Fecha', render: (value) => uiManager.formatDate(value) },
            { key: 'material_name', title: 'Material' },
            { key: 'quantity', title: 'Cantidad' },
            { key: 'unit_cost', title: 'Costo Unit.', render: (value) => value ? uiManager.formatCurrency(value) : '-' },
            { key: 'supplier', title: 'Proveedor' },
            { key: 'user_name', title: 'Usuario' }
        ];

        const table = uiManager.createDataTable(ingressList, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },

    /**
     * Render egress history table
     * @param {Array} egressList - Array of egress records
     */
    renderEgressTable(egressList) {
        const container = document.getElementById('egress-table-container');
        if (!container) return;

        const columns = [
            { key: 'egress_date', title: 'Fecha', render: (value) => uiManager.formatDate(value) },
            { key: 'material_name', title: 'Material' },
            { key: 'quantity', title: 'Cantidad' },
            { key: 'project_name', title: 'Proyecto' },
            { key: 'receiver_person', title: 'Responsable' },
            { key: 'user_name', title: 'Usuario' }
        ];

        const table = uiManager.createDataTable(egressList, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },

    /**
     * Show low stock alert modal
     * @param {Array} stockList - Current stock list
     */
    showLowStockAlert(stockList) {
        const lowStockItems = stockList.filter(item => 
            item.current_stock <= item.minimum_stock && item.minimum_stock > 0
        );

        if (lowStockItems.length === 0) {
            uiManager.showToast('No hay materiales con stock bajo', 'info');
            return;
        }

        const modalContent = /*html*/ `
            <div class="alert alert-warning">
                <strong>¡Atención!</strong> Los siguientes materiales tienen stock bajo:
            </div>
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Stock Actual</th>
                            <th>Stock Mínimo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lowStockItems.map(item => `
                            <tr>
                                <td>${item.material_name}</td>
                                <td>${item.current_stock}</td>
                                <td>${item.minimum_stock}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true }
        ];

        uiManager.createModal('low-stock-modal', 'Materiales con Stock Bajo', modalContent, buttons);
        uiManager.showModal('low-stock-modal');
    }
};
