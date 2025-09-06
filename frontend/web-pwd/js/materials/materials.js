// Core materials management logic
import { uiManager } from '../core/ui.js';
import { materialsUI } from './materials.ui.js';
import { materialsRequests } from './materials.requests.js';

class MaterialsManager {
    constructor() {
        this.materials = [];
        this.currentMaterial = null;
        this.isLoading = false;
    }

    async loadMaterials() {
        try {
            this.isLoading = true;
            const response = await materialsRequests.getMaterials();
            this.materials = response.data || [];
            materialsUI.renderMaterialsTable(this.materials);
        } catch (error) {
            console.error('Error loading materials:', error);
            uiManager.showToast('Error cargando materiales', 'error');
        } finally {
            this.isLoading = false;
        }
    }

    async saveMaterial() {
        try {
            const form = document.getElementById('material-form');
            const validation = uiManager.validateForm(form);

            if (!validation.isValid) {
                uiManager.showToast(validation.errors.join('<br>'), 'error');
                return;
            }

            const formData = new FormData(form);
            const materialData = Object.fromEntries(formData.entries());

            let response;
            if (this.currentMaterial) {
                response = await materialsRequests.updateMaterial(this.currentMaterial.id_material, materialData);
            } else {
                response = await materialsRequests.createMaterial(materialData);
            }

            if (response.success) {
                uiManager.showToast(
                    this.currentMaterial ? 'Material actualizado exitosamente' : 'Material creado exitosamente',
                    'success'
                );
                uiManager.hideModal('material-modal');
                await this.loadMaterials();
            } else {
                throw new Error(response.message || 'Error al guardar material');
            }

        } catch (error) {
            console.error('Error saving material:', error);
            uiManager.showToast('Error al guardar material: ' + error.message, 'error');
        }
    }

    async editMaterial(materialId) {
        try {
            const material = this.materials.find(m => m.id_material === materialId);
            if (!material) {
                uiManager.showToast('Material no encontrado', 'error');
                return;
            }

            this.currentMaterial = material;
            materialsUI.showCreateMaterialModal(material);
        } catch (error) {
            console.error('Error editing material:', error);
            uiManager.showToast('Error al editar material', 'error');
        }
    }

    async deleteMaterial(materialId) {
        try {
            const material = this.materials.find(m => m.id_material === materialId);
            if (!material) {
                uiManager.showToast('Material no encontrado', 'error');
                return;
            }

            const confirmed = await uiManager.confirm(
                `¿Está seguro que desea eliminar el material "${material.nombre_material}"?`,
                'Confirmar Eliminación'
            );

            if (!confirmed) return;

            const response = await materialsRequests.deleteMaterial(materialId);
            
            if (response.success) {
                uiManager.showToast('Material eliminado exitosamente', 'success');
                await this.loadMaterials();
            } else {
                throw new Error(response.message || 'Error al eliminar material');
            }

        } catch (error) {
            console.error('Error deleting material:', error);
            uiManager.showToast('Error al eliminar material: ' + error.message, 'error');
        }
    }

    async exportMaterials() {
        try {
            const response = await materialsRequests.exportMaterials();
            
            if (response.success) {
                const blob = new Blob([JSON.stringify(response.data, null, 2)], {
                    type: 'application/json'
                });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = /*html*/ `materiales_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                
                uiManager.showToast('Materiales exportados exitosamente', 'success');
            } else {
                throw new Error(response.message || 'Error al exportar materiales');
            }

        } catch (error) {
            console.error('Error exporting materials:', error);
            uiManager.showToast('Error al exportar materiales: ' + error.message, 'error');
        }
    }

    filterMaterials(searchTerm, categoryFilter) {
        materialsUI.filterMaterials(this.materials, searchTerm, categoryFilter);
    }

    reset() {
        this.currentMaterial = null;
    }

    showCreateMaterialModal() {
        this.reset();
        materialsUI.showCreateMaterialModal();
    }

    init() {
        materialsUI.initEventListeners(this);
    }
}

// Global instance
export const materialsManager = new MaterialsManager();