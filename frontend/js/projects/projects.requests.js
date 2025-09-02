// API requests for projects domain
export const projectsRequests = {
    /**
     * Get all projects
     * @param {boolean} includeInactive - Whether to include inactive projects
     * @returns {Promise} - API response
     */
    async getProjects(includeInactive = false) {
        try {
            const response = await fetch(`/api/projects?include_inactive=${includeInactive}`, {
            });
            return await response.json();
        } catch (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }
    },

    /**
     * Create a new project
     * @param {Object} projectData - Project data to create
     * @returns {Promise} - API response
     */
    async createProject(projectData) {
        try {
            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error creating project:', error);
            throw error;
        }
    },

    /**
     * Update an existing project
     * @param {number} projectId - ID of the project to update
     * @param {Object} projectData - Updated project data
     * @returns {Promise} - API response
     */
    async updateProject(projectId, projectData) {
        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });
            return await response.json();
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    },

    /**
     * Delete a project
     * @param {number} projectId - ID of the project to delete
     * @returns {Promise} - API response
     */
    async deleteProject(projectId) {
        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: 'DELETE',
            });
            return await response.json();
        } catch (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    }
};