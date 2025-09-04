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
            </div>
        `;
    }
};