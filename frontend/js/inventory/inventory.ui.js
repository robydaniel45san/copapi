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
                <h2>Control de Inventario</h2>
                <div class="section-actions">
                    <button onclick="inventoryManager.showIngressModal()" class="btn btn-success" title="Registrar ingreso de materiales" aria-label="Registrar ingreso de materiales">
                        <i class="fas fa-arrow-down"></i> Registrar Ingreso
                    </button>
                    <button onclick="inventoryManager.showEgressModal()" class="btn btn-warning" title="Registrar salida de materiales" aria-label="Registrar salida de materiales">
                        <i class="fas fa-arrow-up"></i> Registrar Salida
                    </button>
                    <button onclick="inventoryManager.showLowStockAlert()" class="btn btn-danger" title="Ver materiales con stock bajo" aria-label="Ver materiales con stock bajo">
                        <i class="fas fa-exclamation-triangle"></i> Stock Bajo
                    </button>
                </div>
            </div>
            
            <div class="inventory-tabs">
                <button class="tab-btn active" data-tab="stock" onclick="inventoryManager.loadInventoryData()" title="Ver stock actual" aria-label="Ver stock actual">Stock Actual</button>
                <button class="tab-btn" data-tab="ingress" onclick="inventoryManager.loadIngressHistory()" title="Ver historial de ingresos" aria-label="Ver historial de ingresos">Historial Ingresos</button>
                <button class="tab-btn" data-tab="egress" onclick="inventoryManager.loadEgressHistory()" title="Ver historial de salidas" aria-label="Ver historial de salidas">Historial Salidas</button>
            </div>

            <div class="tab-content">
                <div id="stock" class="tab-pane active">
                    <div id="stock-table-container" class="table-container">
                        <!-- Stock table will be loaded here -->
                    </div>
                </div>
                
                <div id="ingress" class="tab-pane">
                    <div id="ingress-table-container" class="table-container">
                        <!-- Ingress table will be loaded here -->
                    </div>
                </div>
                
                <div id="egress" class="tab-pane">
                    <div id="egress-table-container" class="table-container">
                        <!-- Egress table will be loaded here -->
                    </div>
                </div>
            </div>
        `;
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
     * Show egress modal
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
