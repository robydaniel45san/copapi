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
            { key: 'code', title: 'Código', sortable: true },
            { key: 'name', title: 'Nombre', sortable: true },
            { key: 'location', title: 'Ubicación' },
            { 
                key: 'start_date', 
                title: 'Fecha Inicio',
                render: (value) => uiManager.formatDate(value)
            },
            { 
                key: 'end_date', 
                title: 'Fecha Fin',
                render: (value) => uiManager.formatDate(value)
            },
            { 
                key: 'status', 
                title: 'Estado',
                render: (value) => {
                    const statusColors = {
                        'PLANNING': 'secondary',
                        'ACTIVE': 'success',
                        'PAUSED': 'warning',
                        'COMPLETED': 'info',
                        'CANCELLED': 'danger'
                    };
                    return `<span class="badge badge-${statusColors[value] || 'secondary'}">${value}</span>`;
                }
            },
            {
                key: 'actions',
                title: 'Acciones',
                render: (value, row) => /*html*/ `
                    <button class="btn btn-sm btn-primary" onclick="projectsManager.editProject(${row.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-info" onclick="projectsManager.viewProjectDetails(${row.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="projectsManager.deleteProject(${row.id})">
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
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Código *</label>
                            <input type="text" name="code" class="form-control" required data-label="Código" value="${project ? project.code : ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Nombre *</label>
                            <input type="text" name="name" class="form-control" required data-label="Nombre" value="${project ? project.name : ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-12">
                        <div class="form-group">
                            <label class="form-label">Ubicación *</label>
                            <input type="text" name="location" class="form-control" required data-label="Ubicación" value="${project ? project.location : ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Fecha Inicio *</label>
                            <input type="date" name="start_date" class="form-control" required data-label="Fecha Inicio" value="${project ? project.start_date : ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Fecha Fin Estimada</label>
                            <input type="date" name="end_date" class="form-control" value="${project ? project.end_date : ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Presupuesto</label>
                            <input type="number" name="budget" class="form-control" min="0" step="0.01" value="${project ? project.budget : ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Estado</label>
                            <select name="status" class="form-control">
                                <option value="PLANNING" ${project && project.status === 'PLANNING' ? 'selected' : ''}>Planificación</option>
                                <option value="ACTIVE" ${project && project.status === 'ACTIVE' ? 'selected' : ''}>Activo</option>
                                <option value="PAUSED" ${project && project.status === 'PAUSED' ? 'selected' : ''}>Pausado</option>
                                <option value="COMPLETED" ${project && project.status === 'COMPLETED' ? 'selected' : ''}>Completado</option>
                                <option value="CANCELLED" ${project && project.status === 'CANCELLED' ? 'selected' : ''}>Cancelado</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Supervisor</label>
                    <input type="text" name="supervisor" class="form-control" value="${project ? project.supervisor : ''}">
                </div>
                <div class="form-group">
                    <label class="form-label">Descripción</label>
                    <textarea name="description" class="form-control" rows="3">${project ? project.description : ''}</textarea>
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
                        <strong>Código:</strong> ${project.code}
                    </div>
                    <div class="col-md-6">
                        <strong>Estado:</strong> <span class="badge badge-info">${project.status}</span>
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-12">
                        <strong>Nombre:</strong> ${project.name}
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-12">
                        <strong>Ubicación:</strong> ${project.location}
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-6">
                        <strong>Fecha Inicio:</strong> ${uiManager.formatDate(project.start_date)}
                    </div>
                    <div class="col-md-6">
                        <strong>Fecha Fin:</strong> ${uiManager.formatDate(project.end_date)}
                    </div>
                </div>
                <div class="row mt-2">
                    <div class="col-md-6">
                        <strong>Presupuesto:</strong> ${project.budget ? uiManager.formatCurrency(project.budget) : 'No definido'}
                    </div>
                    <div class="col-md-6">
                        <strong>Supervisor:</strong> ${project.supervisor || 'No asignado'}
                    </div>
                </div>
                ${project.description ? /*html*/ `
                    <div class="row mt-2">
                        <div class="col-md-12">
                            <strong>Descripción:</strong><br>
                            ${project.description}
                        </div>
                    </div>
                ` : ''}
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