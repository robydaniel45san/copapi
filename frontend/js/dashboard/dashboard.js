// Dashboard management logic
import { dashboardUI } from './dashboard.ui.js';

class DashboardManager {
    constructor() {
        this.dashboardData = null;
    }

    loadDashboard() {
        dashboardUI.renderDashboard({});
    }
}

export const dashboardManager = new DashboardManager();