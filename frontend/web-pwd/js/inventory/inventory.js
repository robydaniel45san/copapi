// Core inventory management logic
import { uiManager } from '../core/ui.js';
import { inventoryUI } from './inventory.ui.js';
import { inventoryRequests } from './inventory.requests.js';

class InventoryManager {
    constructor() {
        this.ingressList = [];
        this.egressList = [];
        this.stockList = [];
        this.materials = [];
        this.projects = [];
        this.movements = [];
        this.currentView = 'table';
        this.currentTab = 'stock';
        this.filters = {
            search: '',
            warehouse: '',
            status: ''
        };
    }

    async loadInventoryData() {
        try {
            const [stockResponse, materialsResponse, projectsResponse] = await Promise.all([
                inventoryRequests.getStock(),
                inventoryRequests.getMaterials(),
                inventoryRequests.getProjects()
            ]);

            this.stockList = stockResponse.data || [];
            this.materials = materialsResponse.data || [];
            this.projects = projectsResponse.data || [];
            
            inventoryUI.renderStockTable(this.stockList);
        } catch (error) {
            console.error('Error loading inventory data:', error);
            uiManager.showToast('Error cargando datos de inventario', 'error');
        }
    }

    showIngressModal() {
        inventoryUI.showIngressModal(this.materials);
    }

    showEgressModal() {
        inventoryUI.showEgressModal(this.materials, this.projects);
    }

    updateAvailableStock(materialId) {
        inventoryUI.updateAvailableStock(this.stockList, materialId);
    }

    async saveIngress() {
        const form = document.getElementById('ingress-form');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        const formData = new FormData(form);
        const ingressData = Object.fromEntries(formData.entries());

        try {
            const response = await inventoryRequests.createIngress(ingressData);
            
            if (response.success) {
                uiManager.showToast('Ingreso registrado correctamente', 'success');
                uiManager.closeModal('ingress-modal');
                await this.loadInventoryData();
            } else {
                uiManager.showToast(response.message || 'Error registrando ingreso', 'error');
            }
        } catch (error) {
            console.error('Error saving ingress:', error);
            uiManager.showToast('Error registrando ingreso', 'error');
        }
    }

    async saveEgress() {
        const form = document.getElementById('egress-form');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        const formData = new FormData(form);
        const egressData = Object.fromEntries(formData.entries());

        const materialId = egressData.material_id;
        const quantity = parseFloat(egressData.quantity);
        const stockItem = this.stockList.find(s => s.material_id == materialId);
        const availableStock = stockItem ? parseFloat(stockItem.current_stock || 0) : 0;

        if (quantity > availableStock) {
            uiManager.showToast('La cantidad solicitada excede el stock disponible', 'error');
            return;
        }

        try {
            const response = await inventoryRequests.createEgress(egressData);
            
            if (response.success) {
                uiManager.showToast('Salida registrada correctamente', 'success');
                uiManager.closeModal('egress-modal');
                await this.loadInventoryData();
            } else {
                uiManager.showToast(response.message || 'Error registrando salida', 'error');
            }
        } catch (error) {
            console.error('Error saving egress:', error);
            uiManager.showToast('Error registrando salida', 'error');
        }
    }

    async loadIngressHistory() {
        try {
            const response = await inventoryRequests.getIngressHistory();
            this.ingressList = response.data || [];
            inventoryUI.renderIngressTable(this.ingressList);
        } catch (error) {
            console.error('Error loading ingress history:', error);
            uiManager.showToast('Error cargando historial de ingresos', 'error');
        }
    }

    async loadEgressHistory() {
        try {
            const response = await inventoryRequests.getEgressHistory();
            this.egressList = response.data || [];
            inventoryUI.renderEgressTable(this.egressList);
        } catch (error) {
            console.error('Error loading egress history:', error);
            uiManager.showToast('Error cargando historial de salidas', 'error');
        }
    }

    showLowStockAlert() {
        inventoryUI.showLowStockAlert(this.stockList);
    }

    async loadDashboard() {
        await inventoryUI.loadDashboard();
    }

    showAdjustmentModal() {
        inventoryUI.showAdjustmentModal(this.materials);
    }

    async saveAdjustment() {
        const form = document.getElementById('adjustment-form');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        const formData = new FormData(form);
        const adjustmentData = Object.fromEntries(formData.entries());

        try {
            const response = await inventoryRequests.createAdjustment(adjustmentData);
            
            if (response.success) {
                uiManager.showToast('Ajuste de inventario creado correctamente', 'success');
                uiManager.closeModal('adjustment-modal');
                await this.loadInventoryData();
                await this.loadDashboard();
            } else {
                uiManager.showToast(response.error || 'Error creando ajuste', 'error');
            }
        } catch (error) {
            console.error('Error saving adjustment:', error);
            uiManager.showToast('Error creando ajuste de inventario', 'error');
        }
    }

    switchView(viewType) {
        this.currentView = viewType;
        const tableContainer = document.getElementById('stock-table-container');
        const cardsContainer = document.getElementById('stock-cards-container');
        const tableBtn = document.getElementById('table-view-btn');
        const cardBtn = document.getElementById('card-view-btn');

        if (viewType === 'table') {
            tableContainer.classList.remove('d-none');
            cardsContainer.classList.add('d-none');
            tableBtn.classList.add('active');
            cardBtn.classList.remove('active');
        } else {
            tableContainer.classList.add('d-none');
            cardsContainer.classList.remove('d-none');
            cardBtn.classList.add('active');
            tableBtn.classList.remove('active');
            // Render cards view
            inventoryUI.renderStockCards(this.stockList);
        }
    }

    showTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tabName);
        });

        // Load data for the specific tab
        switch (tabName) {
            case 'stock':
                this.loadInventoryData();
                break;
            case 'movements':
                this.loadMovements();
                break;
            case 'reports':
                // Reports are static for now
                break;
        }
    }

    async loadMovements() {
        try {
            const filters = {};
            
            // Get filter values
            const dateStart = document.getElementById('movement-date-start')?.value;
            const dateEnd = document.getElementById('movement-date-end')?.value;
            const movementType = document.getElementById('movement-type-filter')?.value;
            
            if (dateStart) filters.fecha_inicio = dateStart;
            if (dateEnd) filters.fecha_fin = dateEnd;
            if (movementType) filters.tipo_movimiento = movementType;
            
            const response = await inventoryRequests.getMovements(filters);
            
            if (response.success) {
                this.movements = response.data;
                inventoryUI.renderMovementsTable(this.movements);
            } else {
                uiManager.showToast('Error cargando movimientos', 'error');
            }
        } catch (error) {
            console.error('Error loading movements:', error);
            uiManager.showToast('Error cargando movimientos', 'error');
        }
    }

    applyFilters() {
        const search = document.getElementById('material-search')?.value || '';
        const warehouse = document.getElementById('warehouse-filter')?.value || '';
        const status = document.getElementById('stock-status-filter')?.value || '';
        
        this.filters = { search, warehouse, status };
        
        // Apply search filter
        if (search) {
            inventoryUI.filterStockTable(search);
        }
        
        // Apply other filters (implement as needed)
        this.filterByStatus(status);
    }

    clearFilters() {
        // Clear all filter inputs
        const searchInput = document.getElementById('material-search');
        const warehouseSelect = document.getElementById('warehouse-filter');
        const statusSelect = document.getElementById('stock-status-filter');
        
        if (searchInput) searchInput.value = '';
        if (warehouseSelect) warehouseSelect.value = '';
        if (statusSelect) statusSelect.value = '';
        
        this.filters = { search: '', warehouse: '', status: '' };
        
        // Re-render stock table without filters
        inventoryUI.renderStockTable(this.stockList);
    }

    filterByStatus(status) {
        if (!status) return;
        
        const table = document.querySelector('#stock-table-container table');
        if (!table) return;

        const rows = table.querySelectorAll('tbody tr');
        rows.forEach((row, index) => {
            const stockItem = this.stockList[index];
            if (!stockItem) return;
            
            let show = false;
            
            switch (status) {
                case 'low':
                    show = stockItem.current_stock <= stockItem.minimum_stock;
                    break;
                case 'ok':
                    show = stockItem.current_stock > stockItem.minimum_stock;
                    break;
                case 'zero':
                    show = stockItem.current_stock === 0;
                    break;
                default:
                    show = true;
            }
            
            row.style.display = show ? '' : 'none';
        });
    }

    async exportReport(reportType) {
        try {
            const filters = this.filters;
            const queryParams = new URLSearchParams();
            
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    queryParams.append(key, filters[key]);
                }
            });
            
            const url = `/api/inventory/export/${reportType}?${queryParams.toString()}`;
            
            // Create a temporary link to download the file
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', '');
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            uiManager.showToast('Exportación iniciada', 'success');
        } catch (error) {
            console.error('Error exporting report:', error);
            uiManager.showToast('Error exportando reporte', 'error');
        }
    }

    async showLowStockReport() {
        try {
            const response = await inventoryRequests.getLowStockMaterials();
            
            if (response.success) {
                const lowStockItems = response.data;
                
                const modalContent = /*html*/ `
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle"></i>
                        Se encontraron <strong>${lowStockItems.length}</strong> materiales con stock bajo.
                    </div>
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Material</th>
                                    <th>Código</th>
                                    <th>Stock Actual</th>
                                    <th>Stock Mínimo</th>
                                    <th>Déficit</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${lowStockItems.map(item => /*html*/ `
                                    <tr>
                                        <td>${item.nombre_material}</td>
                                        <td>${item.codigo}</td>
                                        <td><span class="badge badge-danger">${item.stock_actual}</span></td>
                                        <td>${item.stock_minimo}</td>
                                        <td class="text-danger"><strong>${item.deficit}</strong></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `;
                
                const buttons = [
                    { text: 'Cerrar', type: 'secondary', dismiss: true },
                    { text: 'Exportar CSV', type: 'primary', action: 'inventoryManager.exportReport("low_stock")' }
                ];
                
                uiManager.createModal('low-stock-modal', 'Materiales con Stock Bajo', modalContent, buttons);
                uiManager.showModal('low-stock-modal');
            }
        } catch (error) {
            console.error('Error loading low stock report:', error);
            uiManager.showToast('Error cargando reporte de stock bajo', 'error');
        }
    }

    showStockAnalysis() {
        const modalContent = /*html*/ `
            <div class="row">
                <div class="col-md-6">
                    <canvas id="stock-chart" width="400" height="300"></canvas>
                </div>
                <div class="col-md-6">
                    <h5>Resumen del Inventario</h5>
                    <ul class="list-group">
                        <li class="list-group-item d-flex justify-content-between">
                            <span>Total de Materiales:</span>
                            <strong>${this.stockList.length}</strong>
                        </li>
                        <li class="list-group-item d-flex justify-content-between">
                            <span>Materiales con Stock:</span>
                            <strong>${this.stockList.filter(item => item.current_stock > 0).length}</strong>
                        </li>
                        <li class="list-group-item d-flex justify-content-between">
                            <span>Stock Bajo:</span>
                            <strong class="text-danger">${this.stockList.filter(item => item.current_stock <= item.minimum_stock).length}</strong>
                        </li>
                        <li class="list-group-item d-flex justify-content-between">
                            <span>Sin Stock:</span>
                            <strong class="text-warning">${this.stockList.filter(item => item.current_stock === 0).length}</strong>
                        </li>
                    </ul>
                </div>
            </div>
        `;
        
        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true }
        ];
        
        uiManager.createModal('stock-analysis-modal', 'Análisis de Inventario', modalContent, buttons);
        uiManager.showModal('stock-analysis-modal');
    }

    showRotationAnalysis() {
        uiManager.showToast('Funcionalidad en desarrollo', 'info');
    }
}

export const inventoryManager = window.inventoryManager;
