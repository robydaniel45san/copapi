// Dashboard management logic
import { uiManager } from '../core/ui.js';
import { reportsRequests } from '../reports/reports.requests.js';
import { dashboardUI } from './dashboard.ui.js';

class DashboardManager {
    constructor() {
        this.dashboardData = null;
    }

    async loadDashboard() {
        try {
            uiManager.showLoading(document.getElementById('dashboard'));
            const response = await reportsRequests.getDashboardData();
            
            if (response.success) {
                this.dashboardData = response;
                dashboardUI.renderDashboard(this.dashboardData.report); // Pass the report object
            } else {
                throw new Error(response.message || 'Error cargando datos del dashboard');
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            uiManager.showToast('Error cargando datos del dashboard', 'error');
        } finally {
            uiManager.hideLoading(document.getElementById('dashboard'));
        }
    }
}

export const dashboardManager = new DashboardManager();