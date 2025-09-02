// Core projects management logic
import { uiManager } from '../core/ui.js';
import { projectsRequests } from './projects.requests.js';
import { projectsUI } from './projects.ui.js';

class ProjectsManager {
    constructor() {
        this.projects = [];
        this.currentPage = 1;
        this.itemsPerPage = 10;
    }

    async loadProjects() {
        try {
            const response = await projectsRequests.getProjects();
            this.projects = response.data || [];
            projectsUI.renderProjectsTable(this.projects, this.currentPage, this.itemsPerPage);
        } catch (error) {
            console.error('Error loading projects:', error);
            const container = document.getElementById('projects-table-container');
            if (container) {
                container.innerHTML = '<div class="alert alert-warning">Error cargando proyectos</div>';
            }
        }
    }

    async saveProject() {
        const form = document.getElementById('project-form');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        const formData = new FormData(form);
        const projectData = Object.fromEntries(formData.entries());

        try {
            let response;
            if (projectData.id) {
                response = await projectsRequests.updateProject(projectData.id, projectData);
            } else {
                response = await projectsRequests.createProject(projectData);
            }

            if (response.success) {
                uiManager.showToast(
                    projectData.id ? 'Proyecto actualizado correctamente' : 'Proyecto creado correctamente',
                    'success'
                );
                uiManager.closeModal('project-modal');
                uiManager.removeModal('project-modal');
                await this.loadProjects();
            } else {
                uiManager.showToast(response.message || 'Error guardando proyecto', 'error');
            }
        } catch (error) {
            console.error('Error saving project:', error);
            uiManager.showToast('Error guardando proyecto', 'error');
        }
    }

    async deleteProject(id) {
        const confirmed = await uiManager.confirm(
            '¿Está seguro de que desea eliminar este proyecto?',
            'Confirmar Eliminación'
        );

        if (!confirmed) return;

        try {
            const response = await projectsRequests.deleteProject(id);
            
            if (response.success) {
                uiManager.showToast('Proyecto eliminado correctamente', 'success');
                await this.loadProjects();
            } else {
                uiManager.showToast(response.message || 'Error eliminando proyecto', 'error');
            }
        } catch (error) {
            console.error('Error deleting project:', error);
            uiManager.showToast('Error eliminando proyecto', 'error');
        }
    }

    async viewProjectDetails(id) {
        const project = this.projects.find(p => p.id === id);
        if (!project) {
            uiManager.showToast('Proyecto no encontrado', 'error');
            return;
        }
        
        projectsUI.showProjectDetailsModal(project);
    }
}

export const projectsManager = new ProjectsManager();