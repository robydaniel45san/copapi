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
                render: (_, row) => /*html*/ `
                    <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); projectsManager.editProject(${row.id_proyecto})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); projectsManager.deleteProject(${row.id_proyecto})">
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

        // Add click event listeners to table rows
        const rows = table.querySelectorAll('tbody tr');
        rows.forEach((row, index) => {
            if (paginatedProjects[index]) {
                row.style.cursor = 'pointer';
                row.addEventListener('click', () => {
                    projectsManager.viewProjectDetails(paginatedProjects[index].id_proyecto);
                });
            }
        });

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
        const isEdit = project !== null;
        const modalTitle = isEdit ? 'Editar Proyecto' : 'Nuevo Proyecto';
        
        const modalContent = /*html*/ `
            <form id="project-form" data-form="project">
                <div class="row g-3">
                    <div class="col-md-8">
                        <div class="form-group">
                            <label class="form-label">Nombre Proyecto *</label>
                            <input type="text" name="nombre_proyecto" class="form-control" required data-label="Nombre Proyecto" value="${project ? project.nombre_proyecto : ''}">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="form-group">
                            <label class="form-label">Tipo Proyecto *</label>
                            <select name="tipo_proyecto" class="form-control" required data-label="Tipo Proyecto">
                                <option value="">Seleccione tipo</option>
                                <option value="Agua Potable" ${project && project.tipo_proyecto === 'Agua Potable' ? 'selected' : ''}>Agua Potable</option>
                                <option value="Alcantarillado Sanitario" ${project && project.tipo_proyecto === 'Alcantarillado Sanitario' ? 'selected' : ''}>Alcantarillado Sanitario</option>
                                <option value="Otro" ${project && project.tipo_proyecto === 'Otro' ? 'selected' : ''}>Otro</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="row g-3">
                    <div class="col-md-12">
                        <div class="form-group">
                            <label class="form-label">Barrio *</label>
                            <input type="text" name="id_barrio" class="form-control" required data-label="Barrio" value="${project ? project.id_barrio : ''}">
                        </div>
                    </div>
                </div>
                ${isEdit ? `
                <div class="row g-3">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Estado</label>
                            <select name="status" class="form-control" data-label="Estado">
                                <option value="ACTIVO" ${project && project.status === 'ACTIVO' ? 'selected' : ''}>ACTIVO</option>
                                <option value="INACTIVO" ${project && project.status === 'INACTIVO' ? 'selected' : ''}>INACTIVO</option>
                                <option value="EN_PROGRESO" ${project && project.status === 'EN_PROGRESO' ? 'selected' : ''}>EN PROGRESO</option>
                                <option value="COMPLETADO" ${project && project.status === 'COMPLETADO' ? 'selected' : ''}>COMPLETADO</option>
                                <option value="CANCELADO" ${project && project.status === 'CANCELADO' ? 'selected' : ''}>CANCELADO</option>
                            </select>
                        </div>
                    </div>
                </div>
                ` : ''}
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: isEdit ? 'Actualizar' : 'Guardar', type: 'primary', action: 'projectsManager.saveProject()' }
        ];

        uiManager.createModal('project-modal', modalTitle, modalContent, buttons);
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
     * Show project details view in projects section
     * @param {Object} project - Project data
     */
    showProjectDetailsView(project) {
        const projectsSection = document.getElementById('projects');
        if (!projectsSection) return;

        const statusColors = {
            'ACTIVO': 'success',
            'INACTIVO': 'secondary',
            'EN_PROGRESO': 'warning',
            'COMPLETADO': 'info',
            'CANCELADO': 'danger'
        };

        const projectTypeIcons = {
            'Agua Potable': 'fa-tint',
            'Alcantarillado Sanitario': 'fa-water',
            'default': 'fa-project-diagram'
        };

        const statusIcon = project.status || 'ACTIVO';
        const typeIcon = projectTypeIcons[project.tipo_proyecto] || projectTypeIcons.default;

        projectsSection.innerHTML = /*html*/ `
            <div class="section-header">
                <div class="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div class="flex-grow-1">
                        <div class="d-flex align-items-center gap-3 mb-2">
                            <div class="project-icon">
                                <i class="fas ${typeIcon} fa-2x text-primary"></i>
                            </div>
                            <div>
                                <h2 class="mb-1">${project.nombre_proyecto}</h2>
                                <div class="d-flex align-items-center gap-3">
                                    <span class="badge badge-${statusColors[statusIcon] || 'secondary'} fs-6">
                                        <i class="fas fa-circle fa-xs me-1"></i>${statusIcon}
                                    </span>
                                    <span class="text-muted">ID: ${project.id_proyecto}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row g-4">
            <div class="card border-0 shadow-sm mb-4">
                        <div class="card-body">
                            <div class="d-grid gap-2">
                                <button class="btn btn-primary d-flex align-items-center justify-content-center gap-2" 
                                        onclick="projectsManager.editProject(${project.id_proyecto})">
                                    <i class="fas fa-edit"></i>
                                    <span>Editar Proyecto</span>
                                </button>
                                                                <button class="btn btn-outline-danger d-flex align-items-center justify-content-center gap-2" 
                                        onclick="projectsManager.deleteProject(${project.id_proyecto})">
                                    <i class="fas fa-trash"></i>
                                    <span>Eliminar Proyecto</span>
                                </button>
                            </div>
                        </div>
                    </div>
                <!-- Información Principal -->
                <div class="col-lg-8">
                    <div class="card border-0 shadow-sm">
                        <div class="card-header bg-white border-0 py-3">
                            <h5 class="card-title mb-0">
                                <i class="fas fa-info-circle text-primary me-2"></i>
                                Información del Proyecto
                            </h5>
                        </div>
                        <div class="card-body">
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <div class="info-item">
                                        <div class="info-label">
                                            <i class="fas fa-tag text-muted me-2"></i>Tipo de Proyecto
                                        </div>
                                        <div class="info-value fw-semibold">${project.tipo_proyecto}</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="info-item">
                                        <div class="info-label">
                                            <i class="fas fa-map-marker-alt text-muted me-2"></i>Barrio
                                        </div>
                                        <div class="info-value fw-semibold">${project.nombre_barrio || 'No asignado'}</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="info-item">
                                        <div class="info-label">
                                            <i class="fas fa-hashtag text-muted me-2"></i>ID Barrio
                                        </div>
                                        <div class="info-value text-muted">${project.id_barrio}</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="info-item">
                                        <div class="info-label">
                                            <i class="fas fa-calendar text-muted me-2"></i>Estado
                                        </div>
                                        <div class="info-value">
                                            <span class="badge badge-${statusColors[statusIcon] || 'secondary'}">${statusIcon}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Panel Lateral - Acciones y Estado -->
                <div class="col-lg-4">

                    <!-- Estado Actual -->
                    <div class="card border-0 shadow-sm">
                        <div class="card-header bg-white border-0 py-3">
                            <h5 class="card-title mb-0">
                                <i class="fas fa-clipboard-check text-success me-2"></i>
                                Estado Actual
                            </h5>
                        </div>
                        <div class="card-body">
                            <div class="text-center">
                                <div class="status-indicator mb-3">
                                    <i class="fas fa-check-circle fa-3x text-${statusColors[statusIcon] || 'secondary'}"></i>
                                </div>
                                <h6 class="fw-bold">${statusIcon}</h6>
                                <p class="text-muted small mb-0">
                                    Última actualización: ${new Date().toLocaleDateString('es-ES')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Materiales del Proyecto -->
            <div class="row mt-4">
                <div class="col-12">
                    <div class="card border-0 shadow-sm">
                        <div class="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                            <h5 class="card-title mb-0">
                                <i class="fas fa-boxes text-info me-2"></i>
                                Materiales del Proyecto
                            </h5>
                            <button class="btn btn-sm btn-outline-primary" disabled>
                                <i class="fas fa-plus me-1"></i>
                                Asignar Material
                            </button>
                        </div>
                        <div class="card-body">
                            <div id="project-materials-container">
                                <div class="text-center py-5">
                                    <i class="fas fa-box-open fa-4x text-muted mb-3"></i>
                                    <h6 class="text-muted mb-2">No hay materiales asignados</h6>
                                    <p class="text-muted small">Este proyecto aún no tiene materiales asignados. Use el botón superior para asignar materiales al proyecto.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>
                .project-icon {
                    background: linear-gradient(135deg, var(--bs-primary) 0%, var(--bs-primary-bg-subtle) 100%);
                    width: 60px;
                    height: 60px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                }
                
                .info-item {
                    padding: 8px;
                    border-radius: 6px;
                    background: var(--bs-gray-100);
                    transition: all 0.2s ease;
                }
                
                .info-item:hover {
                    background: var(--bs-gray-200);
                    transform: translateY(-1px);
                }
                
                .info-label {
                    font-size: 0.8rem;
                    color: var(--bs-gray-600);
                    margin-bottom: 2px;
                }
                
                .info-value {
                    font-size: 0.9rem;
                }
                
                .status-indicator {
                    animation: pulse 2s infinite;
                }
                
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.7; }
                    100% { opacity: 1; }
                }

                /* Reducir padding de las tarjetas */
                .card {
                    border-radius: 8px;
                }
                
                .card-header {
                    padding: 0.75rem 1rem;
                }
                
                .card-body {
                    padding: 1rem;
                }
            </style>
        `;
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