// UI functions for the dashboard domain
export const dashboardUI = {
    /**
     * Renders the main dashboard content.
     * @param {Object} data - The dashboard data to display.
     */
    renderDashboard(data) {
        const dashboardSection = document.getElementById('dashboard');
        if (!dashboardSection) {
            console.error('Dashboard section not found.');
            return;
        }

        dashboardSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Dashboard</h2>
                <p>Resumen general del sistema</p>
            </div>
            
            <div class="dashboard-cards">
                <div class="card">
                    <div class="card-icon">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <div class="card-content">
                        <h3 id="totalMaterials">${data.inventory_summary?.total_materials || 0}</h3>
                        <p>Materiales Registrados</p>
                    </div>
                </div>
                <div class="card">
                    <div class="card-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="card-content">
                        <h3 id="lowStockMaterials">${data.low_stock_alert?.low_stock_count || 0}</h3>
                        <p>Stock Bajo</p>
                    </div>
                </div>
                <div class="card">
                    <div class="card-icon">
                        <i class="fas fa-project-diagram"></i>
                    </div>
                    <div class="card-content">
                        <h3 id="activeProjects">${data.active_projects_count || 0}</h3>
                        <p>Proyectos Activos</p>
                    </div>
                </div>
                <div class="card">
                    <div class="card-icon">
                        <i class="fas fa-truck"></i>
                    </div>
                    <div class="card-content">
                        <h3 id="todayMovements">${data.today_movements_count || 0}</h3>
                        <p>Movimientos Hoy</p>
                    </div>
                </div>
            </div>

            <div class="dashboard-content">
                <div class="dashboard-section">
                    <h3>Materiales con Stock Bajo</h3>
                    <div id="lowStockList" class="low-stock-list">
                        ${this.renderLowStockList(data.low_stock_alert?.materials || [])}
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Renders the low stock materials list for the dashboard.
     * @param {Array} materials - Array of low stock material objects.
     * @returns {string} HTML string for the low stock list.
     */
    renderLowStockList(materials) {
        if (!materials || materials.length === 0) {
            return /*html*/ '<div class="alert alert-info">No hay materiales con stock bajo.</div>';
        }

        return /*html*/ `
            <div class="table-responsive">
                <table class="table table-striped table-hover">
                    <thead>
                        <tr>
                            <th>Material</th>
                            <th>Código</th>
                            <th>Stock Actual</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${materials.map(material => `
                            <tr>
                                <td>${material.nombre_material}</td>
                                <td>${material.codigo}</td>
                                <td><span class="badge badge-danger">${material.stock_actual}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
};