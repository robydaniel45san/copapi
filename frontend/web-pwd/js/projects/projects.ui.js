// UI functions for projects domain
import { uiManager } from '../core/ui.js';
import { projectsManager } from './projects.js'; // Import projectsManager

export const projectsUI = {
    /**
     * Renders the entire projects section.
     */
    renderProjectsSection() {
        const projectsSection = document.getElementById('projects');
        if (!projectsSection) {
            console.error('Projects section not found.');
            return;
        }

        projectsSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Gestión de Proyectos</h2>
                <div class="section-actions">
                    <button onclick="projectsManager.showCreateProjectModal()" class="btn btn-primary" title="Crear nuevo proyecto" aria-label="Crear nuevo proyecto">
                        <i class="fas fa-plus"></i> Nuevo Proyecto
                    </button>
                </div>
            </div>
            
            <div id="projects-table-container" class="table-container">
                <!-- Projects table will be loaded here -->
            </div>
        `;
    },

    /**
     * Render projects table with pagination
     * @param {Array} projects - Array of project objects
     * @param {number} currentPage - Current page number
     * @param {number} itemsPerPage - Number of items per page
     */
    renderProjectsTable(projects, currentPage, itemsPerPage) {
        const container = document.getElementById('projects-table-container');
        if (!container) return;

        const columns = [
            { key: 'id_proyecto', title: 'ID', sortable: true },
            { key: 'nombre_proyecto', title: 'Nombre Proyecto', sortable: true },
            { key: 'tipo_proyecto', title: 'Tipo Proyecto', sortable: true },
            { key: 'nombre_barrio', title: 'Barrio', sortable: true },
            { 
                key: 'status', 
                title: 'Estado',
                render: (value) => {
                    const statusColors = {
                        'ACTIVO': 'success',
                        'INACTIVO': 'secondary',
                        'EN_PROGRESO': 'warning',
                        'COMPLETADO': 'info',
                        'CANCELADO': 'danger'
                    };
                    const status = value || 'ACTIVO';
                    return `<span class="badge badge-${statusColors[status] || 'secondary'}">${status}</span>`;
                }
            },
            {
                key: 'actions',
                title: 'Acciones',
                render: (value, row) => /*html*/ `
                    <button class="btn btn-sm btn-primary" onclick="projectsManager.editProject(${row.id_proyecto})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-info" onclick="projectsManager.viewProjectDetails(${row.id_proyecto})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="projectsManager.deleteProject(${row.id_proyecto})">
                        <i class="fas fa-trash"></i>
                    </button>
                `
            }
        ];

        // Pagination logic
        const totalItems = projects.length;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedProjects = projects.slice(startIndex, endIndex);

        const table = uiManager.createDataTable(paginatedProjects, columns);
        container.innerHTML = '';
        container.appendChild(table);

        if (totalItems > itemsPerPage) {
            const pagination = uiManager.createPagination(
                totalItems,
                itemsPerPage,
                currentPage,
                (page) => {
                    projectsManager.currentPage = page;
                    projectsUI.renderProjectsTable(projects, page, itemsPerPage);
                }
            );
            container.appendChild(pagination);
        }
    },

    /**
     * Show create/edit project modal
     * @param {Object} project - Project data (optional for edit)
     */
    showCreateProjectModal(project = null) {
        const modalContent = /*html*/ `
            <form id="project-form" data-form="project">
                <div class="row">
                    <div class="col-md-8">
                        <div class="form-group">
                            <label class="form-label">Nombre Proyecto *</label>
                            <input type="text" name="nombre_proyecto" class="form-control" required data-label="Nombre Proyecto" value="${project ? project.nombre_proyecto : ''}">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="form-group">
                            <label class="form-label">Tipo Proyecto *</label>
                            <input type="text" name="tipo_proyecto" class="form-control" required data-label="Tipo Proyecto" value="${project ? project.tipo_proyecto : ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="form-group">
                            <label class="form-label">Barrio *</label>
                            <input type="text" name="id_barrio" class="form-control" required data-label="Barrio" value="${project ? project.id_barrio : ''}">
                        </div>
                    </div>
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: project ? 'Actualizar' : 'Guardar', type: 'primary', action: 'projectsManager.saveProject()' }
        ];

        uiManager.createModal('project-modal', project ? 'Editar Proyecto' : 'Nuevo Proyecto', modalContent, buttons);
        uiManager.showModal('project-modal');
    },

    /**
     * Show project details modal
     * @param {Object} project - Project data
     */
    showProjectDetailsModal(project) {
        const modalContent = /*html*/ `
            <div class="project-details">
                <div class="row">
                    <div class="col-md-6">
                        <strong>ID Proyecto:</strong> ${project.id_proyecto}
                    </div>
                    <div class="col-md-6">
                        <strong>Estado:</strong> <span class="badge badge-info">${project.status || 'ACTIVO'}</span>
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-12">
                        <strong>Nombre Proyecto:</strong> ${project.nombre_proyecto}
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-6">
                        <strong>Tipo Proyecto:</strong> ${project.tipo_proyecto}
                    </div>
                    <div class="col-md-6">
                        <strong>Barrio:</strong> ${project.nombre_barrio || 'No asignado'}
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-12">
                        <strong>ID Barrio:</strong> ${project.id_barrio}
                    </div>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true }
        ];

        uiManager.createModal('project-details-modal', 'Detalles del Proyecto', modalContent, buttons);
        uiManager.showModal('project-details-modal');
    },

    /**
     * Initialize event listeners for projects
     */
    initEventListeners() {
        // New project button
        const newProjectBtn = document.getElementById('new-project-btn');
        if (newProjectBtn) {
            newProjectBtn.addEventListener('click', () => {
                projectsUI.showCreateProjectModal();
            });
        }
    }
};