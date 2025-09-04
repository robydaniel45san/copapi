// UI functions for materials domain
import { uiManager } from '../core/ui.js';

export const materialsUI = {
    /**
     * Renders the entire materials section.
     */
    renderMaterialsSection() {
        const materialsSection = document.getElementById('materials');
        if (!materialsSection) {
            console.error('Materials section not found.');
            return;
        }

        materialsSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Gestión de Materiales</h2>
                <div class="section-actions">
                    <button onclick="materialsManager.showCreateMaterialModal()" class="btn btn-primary" title="Crear nuevo material" aria-label="Crear nuevo material">
                        <i class="fas fa-plus"></i> Nuevo Material
                    </button>
                </div>
            </div>
            
            <div class="filters-section mb-3">
                <div class="row">
                    <div class="col-md-6">
                        <input type="text" id="materialSearchInput" class="form-control" placeholder="Buscar por código o nombre..." title="Buscar materiales" aria-label="Buscar materiales por código o nombre" autocomplete="off">
                    </div>
                    <div class="col-md-4">
                        <select id="materialCategoryFilter" class="form-control" title="Filtrar por categoría" aria-label="Filtrar materiales por categoría">
                            <option value="">Todas las categorías</option>
                            <option value="Construcción">Construcción</option>
                            <option value="Herramientas">Herramientas</option>
                            <option value="Electricidad">Electricidad</option>
                            <option value="Fontanería">Fontanería</option>
                            <option value="Pintura">Pintura</option>
                            <option value="Otros">Otros</option>
                        </select>
                    </div>
                    <div class="col-md-2">
                        <button onclick="materialsManager.loadMaterials()" class="btn btn-secondary" title="Actualizar lista de materiales" aria-label="Actualizar lista de materiales">
                            <i class="fas fa-sync"></i> Actualizar
                        </button>
                    </div>
                </div>
            </div>
            
            <div id="materials-table-container" class="table-container">
                <!-- Materials table will be loaded here -->
            </div>
        `;
    },

    /**
     * Render materials table
     * @param {Array} materials - Array of material objects
     */
    renderMaterialsTable(materials) {
        const container = document.getElementById('materials-table-container');
        if (!container) {
            console.error('Materials table container not found');
            return;
        }

        if (!materials || materials.length === 0) {
            container.innerHTML = '<div class="alert alert-info">No hay materiales disponibles</div>';
            return;
        }

        const columns = [
            { key: 'codigo', title: 'Código', sortable: true },
            { key: 'nombre_material', title: 'Nombre', sortable: true },
            { key: 'descripcion', title: 'Descripción' },
            {
                key: 'actions',
                title: 'Acciones',
                render: (value, row) => /*html*/ `
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="materialsManager.editMaterial(${row.id_material})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="materialsManager.deleteMaterial(${row.id_material})" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        const table = uiManager.createDataTable(materials, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },

    /**
     * Show create/edit material modal
     * @param {Object} material - Material data (optional for edit)
     */
    showCreateMaterialModal(material = null) {
        const modalContent = /*html*/ `
            <form id="material-form" data-form="material">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Código *</label>
                            <input type="text" name="codigo" class="form-control" required data-label="Código" maxlength="50" value="${material ? material.codigo : ''}">
                            <small class="form-text text-muted">Código único del material</small>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Nombre del Material *</label>
                            <input type="text" name="nombre_material" class="form-control" required data-label="Nombre" maxlength="100" value="${material ? material.nombre_material : ''}">
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Descripción</label>
                    <textarea name="descripcion" class="form-control" rows="3" data-label="Descripción">${material ? material.descripcion : ''}</textarea>
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: material ? 'Actualizar Material' : 'Guardar Material', type: 'success', action: 'materialsManager.saveMaterial()' }
        ];

        uiManager.createModal('material-modal', material ? 'Editar Material' : 'Nuevo Material', modalContent, buttons);
        uiManager.showModal('material-modal');
    },

    /**
     * Filter and render materials table based on search term and category
     * @param {Array} materials - Original array of material objects
     * @param {string} searchTerm - Search term
     * @param {string} categoryFilter - Category to filter by
     */
    filterMaterials(materials, searchTerm, categoryFilter) {
        let filteredMaterials = materials;

        if (searchTerm) {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            filteredMaterials = filteredMaterials.filter(material =>
                material.codigo.toLowerCase().includes(lowerCaseSearchTerm) ||
                material.nombre_material.toLowerCase().includes(lowerCaseSearchTerm) ||
                (material.descripcion && material.descripcion.toLowerCase().includes(lowerCaseSearchTerm))
            );
        }

        if (categoryFilter) {
            filteredMaterials = filteredMaterials.filter(material =>
                material.category === categoryFilter
            );
        }

        this.renderMaterialsTable(filteredMaterials);
    },

    /**
     * Initialize event listeners for materials UI
     * @param {Object} managerInstance - The MaterialsManager instance
     */
    initEventListeners(managerInstance) {
        // Search functionality
        const searchInput = document.getElementById('materialSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                managerInstance.filterMaterials(e.target.value, document.getElementById('materialCategoryFilter').value);
            });
        }

        // Category filter functionality
        const categoryFilter = document.getElementById('materialCategoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                managerInstance.filterMaterials(document.getElementById('materialSearchInput').value, e.target.value);
            });
        }

        // New material button (if exists, otherwise it's handled by onclick in HTML)
        const newMaterialBtn = document.querySelector('[onclick="materialsManager.showCreateMaterialModal()"]');
        if (newMaterialBtn) {
            newMaterialBtn.addEventListener('click', () => {
                managerInstance.reset();
                materialsUI.showCreateMaterialModal();
            });
        }

        // Refresh button
        const refreshBtn = document.querySelector('[onclick="materialsManager.loadMaterials()"]');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                managerInstance.loadMaterials();
            });
        }
    }
};

