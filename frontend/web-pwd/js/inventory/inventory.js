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
}

export const inventoryManager = window.inventoryManager;