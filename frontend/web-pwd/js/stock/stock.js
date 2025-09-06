// Core stock management logic
import { uiManager } from '../core/ui.js';
import { stockUI } from './stock.ui.js';
import { stockRequests } from './stock.requests.js';

class StockManager {
    constructor() {
        this.stockList = [];
        this.materials = [];
        this.movements = [];
        this.currentView = 'table';
        this.currentTab = 'stock';
        this.filters = {
            search: '',
            warehouse: '',
            status: ''
        };
    }

    async loadStockData() {
        try {
            const [stockResponse, materialsResponse] = await Promise.all([
                stockRequests.getStock(),
                stockRequests.getMaterials()
            ]);

            this.stockList = stockResponse.data || [];
            this.materials = materialsResponse.data || [];
            
            stockUI.renderStockTable(this.stockList);
            this.initializeDropdowns();
        } catch (error) {
            console.error('Error loading stock data:', error);
            // Load mock data when backend is not available
            this.loadMockData();
            this.initializeDropdowns();
        }
    }
    
    loadMockData() {
        // Mock stock data for testing UI
        this.stockList = [
            {
                id: 1,
                nombre_material: 'Cemento Portland',
                codigo: 'CEM001',
                current_stock: 150,
                minimum_stock: 100,
                almacen: 'Almacén Principal',
                ubicacion: 'A-01',
                unidad: 'Sacos',
                precio_unitario: 25000
            },
            {
                id: 2,
                nombre_material: 'Arena Lavada',
                codigo: 'ARE002', 
                current_stock: 8,
                minimum_stock: 20,
                almacen: 'Almacén Principal',
                ubicacion: 'B-02',
                unidad: 'm³',
                precio_unitario: 45000
            },
            {
                id: 3,
                nombre_material: 'Hierro #4',
                codigo: 'HIE003',
                current_stock: 0,
                minimum_stock: 50,
                almacen: 'Almacén Materiales',
                ubicacion: 'C-01',
                unidad: 'Varillas',
                precio_unitario: 35000
            },
            {
                id: 4,
                nombre_material: 'Bloques #6',
                codigo: 'BLO004',
                current_stock: 500,
                minimum_stock: 200,
                almacen: 'Patio de Bloques',
                ubicacion: 'D-01',
                unidad: 'Unidades',
                precio_unitario: 2500
            },
            {
                id: 5,
                nombre_material: 'Pintura Blanca',
                codigo: 'PIN005',
                current_stock: 12,
                minimum_stock: 15,
                almacen: 'Almacén Químicos',
                ubicacion: 'E-01',
                unidad: 'Galones',
                precio_unitario: 85000
            }
        ];
        
        this.materials = this.stockList.map(item => ({
            id: item.id,
            nombre: item.nombre_material,
            codigo: item.codigo,
            unidad: item.unidad
        }));
        
        stockUI.renderStockTable(this.stockList);
        uiManager.showToast('Mostrando datos de prueba - Backend no disponible', 'info');
    }
    
    initializeDropdowns() {
        // Initialize custom dropdown functionality since Bootstrap JS may not be available
        const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
        
        dropdownToggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                // Close other dropdowns
                document.querySelectorAll('.dropdown-menu').forEach(menu => {
                    if (menu !== toggle.nextElementSibling) {
                        menu.style.display = 'none';
                    }
                });
                
                // Toggle current dropdown
                const menu = toggle.nextElementSibling;
                if (menu && menu.classList.contains('dropdown-menu')) {
                    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
                }
            });
        });
        
        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.dropdown')) {
                document.querySelectorAll('.dropdown-menu').forEach(menu => {
                    menu.style.display = 'none';
                });
            }
        });
    }

    async loadDashboard() {
        try {
            await stockUI.loadDashboard();
        } catch (error) {
            console.error('Error loading dashboard:', error);
            this.loadMockDashboard();
        }
    }
    
    loadMockDashboard() {
        const mockDashboard = {
            metrics: {
                total_materials: 4, // Materials with stock > 0
                total_inventory_value: 2850000,
                low_stock_count: 2, // Arena y Pintura
                total_movements_today: 1
            }
        };
        
        stockUI.renderDashboard(mockDashboard);
    }

    showAdjustmentModal() {
        stockUI.showAdjustmentModal(this.materials);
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
            const response = await stockRequests.createAdjustment(adjustmentData);
            
            if (response.success) {
                uiManager.showToast('Ajuste de inventario creado correctamente', 'success');
                uiManager.closeModal('adjustment-modal');
                await this.loadStockData();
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
            stockUI.renderStockCards(this.stockList);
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
            pane.classList.toggle('active', pane.id === tabName + '-tab');
        });

        // Load data for the specific tab
        switch (tabName) {
            case 'stock':
                this.loadStockData();
                this.loadDashboard();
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
            
            const response = await stockRequests.getMovements(filters);
            
            if (response.success) {
                this.movements = response.data;
                stockUI.renderMovementsTable(this.movements);
            } else {
                uiManager.showToast('Error cargando movimientos', 'error');
            }
        } catch (error) {
            console.error('Error loading movements:', error);
            this.loadMockMovements();
        }
    }
    
    loadMockMovements() {
        const mockMovements = [
            {
                id: 1,
                fecha: new Date(Date.now() - 86400000).toISOString(), // Yesterday
                tipo_movimiento: 'Ingreso por Compra',
                nombre_material: 'Cemento Portland',
                codigo: 'CEM001',
                cantidad: 50,
                almacen: 'Almacén Principal',
                usuario: 'Juan Pérez'
            },
            {
                id: 2,
                fecha: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                tipo_movimiento: 'Salida a Proyecto',
                nombre_material: 'Arena Lavada',
                codigo: 'ARE002',
                cantidad: 12,
                almacen: 'Almacén Principal',
                usuario: 'María Gómez'
            },
            {
                id: 3,
                fecha: new Date().toISOString(), // Today
                tipo_movimiento: 'Ajuste de Inventario',
                nombre_material: 'Hierro #4',
                codigo: 'HIE003',
                cantidad: -10,
                almacen: 'Almacén Materiales',
                usuario: 'Sistema'
            },
            {
                id: 4,
                fecha: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                tipo_movimiento: 'Ingreso por Compra',
                nombre_material: 'Bloques #6',
                codigo: 'BLO004',
                cantidad: 200,
                almacen: 'Patio de Bloques',
                usuario: 'Carlos Ruiz'
            }
        ];
        
        this.movements = mockMovements;
        stockUI.renderMovementsTable(this.movements);
        uiManager.showToast('Mostrando movimientos de prueba - Backend no disponible', 'info');
    }

    applyFilters() {
        const search = document.getElementById('material-search')?.value || '';
        const warehouse = document.getElementById('warehouse-filter')?.value || '';
        const status = document.getElementById('stock-status-filter')?.value || '';
        
        this.filters = { search, warehouse, status };
        
        // Apply search filter
        if (search) {
            stockUI.filterStockTable(search);
        }
        
        // Apply other filters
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
        stockUI.renderStockTable(this.stockList);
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
            
            // Create a temporary link to download the file
            const url = `/api/inventory/export/${reportType}`;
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

    async showLowStockAlert() {
        try {
            const response = await stockRequests.getLowStockMaterials();
            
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
                    { text: 'Exportar CSV', type: 'primary', action: 'stockManager.exportReport("low_stock")' }
                ];
                
                uiManager.createModal('low-stock-modal', 'Materiales con Stock Bajo', modalContent, buttons);
                uiManager.showModal('low-stock-modal');
            }
        } catch (error) {
            console.error('Error loading low stock report:', error);
            uiManager.showToast('Error cargando reporte de stock bajo', 'error');
        }
    }

    showLowStockReport() {
        this.showLowStockAlert();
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

// Create global instance
window.stockManager = new StockManager();
export const stockManager = window.stockManager;
