// Core reports management logic
import { uiManager } from '../core/ui.js';
import { reportsRequests } from './reports.requests.js';
import { reportsUI } from './reports.ui.js';
import { dashboardManager } from '../dashboard/dashboard.js'; // Import dashboardManager

class ReportsManager {
    constructor() {
        this.reportData = {
            inventory: null,
            movements: null,
            projects: null,
            lowStock: null,
            monthly: null
        };
    }

    async generateInventoryReport() {
        try {
            uiManager.showToast('Generando reporte de inventario...', 'info');
            const response = await reportsRequests.getInventorySummary();
            
            if (response.success) {
                this.reportData.inventory = response.report;
                reportsUI.showInventoryReportModal(response.report);
            } else {
                throw new Error(response.message || 'Error generando reporte de inventario');
            }
        } catch (error) {
            console.error('Error generating inventory report:', error);
            uiManager.showToast('Error generando reporte de inventario', 'error');
        }
    }

    async generateKardexReport() {
        try {
            uiManager.showToast('Generando kardex de materiales...', 'info');
            const response = await reportsRequests.getMovementsReport();
            
            if (response.success) {
                this.reportData.movements = response.report;
                reportsUI.showMovementsReportModal(response.report);
            } else {
                throw new Error(response.message || 'Error generando kardex de materiales');
            }
        } catch (error) {
            console.error('Error generating kardex report:', error);
            uiManager.showToast('Error generando kardex de materiales', 'error');
        }
    }

    async generateProjectConsumptionReport() {
        try {
            uiManager.showToast('Generando reporte de consumo por proyecto...', 'info');
            const response = await reportsRequests.getProjectMaterialsReport();
            
            if (response.success) {
                this.reportData.projects = response.report;
                reportsUI.showProjectsReportModal(response.report);
            } else {
                throw new Error(response.message || 'Error generando reporte de consumo por proyecto');
            }
        } catch (error) {
            console.error('Error generating project consumption report:', error);
            uiManager.showToast('Error generando reporte de consumo por proyecto', 'error');
        }
    }

    async generateMonthlyReport() {
        try {
            uiManager.showToast('Generando resumen mensual...', 'info');
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth() + 1;
            
            const response = await reportsRequests.getMonthlySummary(year, month);
            
            if (response.success) {
                this.reportData.monthly = response.report;
                reportsUI.showMonthlyReportModal(response.report);
            } else {
                throw new Error(response.message || 'Error generando resumen mensual');
            }
        } catch (error) {
            console.error('Error generating monthly report:', error);
            uiManager.showToast('Error generando resumen mensual', 'error');
        }
    }

    async exportReport(reportType) {
        try {
            uiManager.showToast(`Exportando reporte de ${reportType}...`, 'info');
            const response = await reportsRequests.exportReport(reportType);
            
            if (response.success) {
                const blob = new Blob([JSON.stringify(response.export_data, null, 2)], {
                    type: 'application/json'
                });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = /*html*/ `${reportType}_report_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
                
                uiManager.showToast('Reporte exportado exitosamente', 'success');
            } else {
                throw new Error(response.message || 'Error exportando reporte');
            }
        } catch (error) {
            console.error(`Error exporting ${reportType} report:`, error);
            uiManager.showToast(`Error exportando reporte de ${reportType}`, 'error');
        }
    }

    async loadDashboardData() {
        try {
            const response = await reportsRequests.getDashboardData();
            
            if (response.success) {
                dashboardManager.loadDashboard();
            } else {
                throw new Error(response.message || 'Error cargando datos del dashboard');
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            uiManager.showToast('Error cargando datos del dashboard', 'error');
        }
    }
}

export const reportsManager = new ReportsManager();