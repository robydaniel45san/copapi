import { authManager } from '../auth/auth.js';
import { uiManager } from './ui.js';
import { dashboardManager } from '../dashboard/dashboard.js';
import { materialsManager } from '../materials/materials.js';
import { materialsUI } from '../materials/materials.ui.js';
import { projectsManager } from '../projects/projects.js';
import { projectsUI } from '../projects/projects.ui.js';
import { inventoryManager } from '../inventory/inventory.js';
import { inventoryUI } from '../inventory/inventory.ui.js';
import { reportsManager } from '../reports/reports.js';
import { reportsUI } from '../reports/reports.ui.js';
import { usersManager } from '../users/users.js';
import { usersUI } from '../users/users.ui.js';
import { ingresosManager } from '../ingresos/ingresos.js';
import { ingresosUI } from '../ingresos/ingresos.ui.js';
import { salidasManager } from '../salidas/salidas.js';
import { salidasUI } from '../salidas/salidas.ui.js';
import { stockManager } from '../stock/stock.js';
import { stockUI } from '../stock/stock.ui.js';

// Make managers globally available for inline event handlers
window.uiManager = uiManager;
window.projectsManager = projectsManager;

// Main application logic and initialization
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Iniciando aplicación...');
    
    try {
        // Check authentication status
        const isAuthenticated = await authManager.initialize();
        console.log('Estado de autenticación:', isAuthenticated);

        if (isAuthenticated) {
            console.log('Usuario autenticado, mostrando aplicación principal');
            await uiManager.showMainApp();
        } else {
            console.log('Usuario no autenticado, mostrando login');
            await uiManager.showLoginScreen();
        }
    } catch (error) {
        console.error('Error durante la inicialización de la aplicación:', error);
        // En caso de error, mostrar login por defecto
        await uiManager.showLoginScreen();
    }
});

// Function to load section data (exported for use in UI manager)
export function loadSectionData(section) {
    console.log('Cargando datos para sección:', section);
    
    switch(section) {
        case 'dashboard':
            if (dashboardManager) {
                dashboardManager.loadDashboard();
            }
            break;
        case 'materials':
            if (materialsManager && materialsUI) {
                materialsUI.renderMaterialsSection();
                materialsManager.loadMaterials();
                materialsUI.initEventListeners(materialsManager);
            }
            break;
        case 'projects':
            if (projectsManager) {
                projectsUI.renderProjectsSection();
                projectsManager.loadProjects();
                projectsUI.initEventListeners();
            }
            break;
        case 'inventory':
            if (inventoryManager && inventoryUI) {
                inventoryUI.renderInventorySection();
                inventoryManager.loadInventoryData();
            }
            break;
        case 'reports':
            if (reportsManager && reportsUI) {
                reportsUI.renderReportsSection();
            }
            break;
        case 'users':
            if (usersManager && usersUI) {
                usersUI.renderUsersSection();
                usersManager.loadUsers();
                usersManager.init();
            }
            break;
        case 'ingress':
            if (ingresosManager && ingresosUI) {
                ingresosUI.renderIngresosSection();
                ingresosManager.init();
            }
            break;
        case 'egress':
            if (salidasManager && salidasUI) {
                salidasUI.renderSalidasSection();
                salidasManager.init();
            }
            break;
        case 'stock':
            if (stockManager && stockUI) {
                stockUI.renderStockSection();
                stockManager.loadStockData();
                stockManager.loadDashboard();
            }
            break;
        case 'audit':
            // Audit functionality - to be implemented
            console.log('Funcionalidad de auditoría no implementada aún');
            break;
        case 'settings':
            // Settings functionality - to be implemented
            console.log('Funcionalidad de configuración no implementada aún');
            break;
        default:
            console.log('Sección no manejada:', section);
    }
}

