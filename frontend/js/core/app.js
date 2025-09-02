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

// Main application logic and initialization
document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication status
    const isAuthenticated = await authManager.initialize();

    if (isAuthenticated) {
        uiManager.showMainApp();
        // Initialize navigation
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.content-section');
        const pageTitle = document.querySelector('.page-title');

        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const targetSectionId = this.getAttribute('data-section');
                
                // Update active nav item
                navItems.forEach(nav => nav.classList.remove('active'));
                this.classList.add('active');
                
                // Show target section
                sections.forEach(s => s.classList.remove('active'));
                const targetSection = document.getElementById(targetSectionId);
                if (targetSection) {
                    targetSection.classList.add('active');
                    // Update page title
                    const sectionHeader = targetSection.querySelector('.section-header h2');
                    if (sectionHeader) {
                        pageTitle.textContent = sectionHeader.textContent;
                    }
                }
                
                // Load section data
                loadSectionData(targetSectionId);

                // Close sidebar on mobile
                const sidebar = document.querySelector('.sidebar');
                const overlay = document.getElementById('overlay');
                if (sidebar && overlay && sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                    overlay.classList.remove('active');
                }
            });
        });
        
        // Initialize tab functionality
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabPanes = document.querySelectorAll('.tab-pane');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const targetTab = this.getAttribute('data-tab');
                
                // Update active tab button
                tabButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Show target tab pane
                tabPanes.forEach(pane => pane.classList.remove('active'));
                document.getElementById(targetTab).classList.add('active');
            });
        });
        
        // Menu toggle functionality
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('overlay');
        
        if (menuToggle && sidebar && overlay) {
            menuToggle.addEventListener('click', function() {
                sidebar.classList.toggle('active');
                overlay.classList.toggle('active');
            });

            overlay.addEventListener('click', function() {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
            });
        }
        
        // Load initial data for dashboard
        loadSectionData('dashboard');
    } else {
        uiManager.showLoginScreen();
    }
});

function loadSectionData(section) {
    switch(section) {
        case 'dashboard':
            if (dashboardManager) {
                dashboardManager.loadDashboard();
            }
            break;
        case 'materials':
            if (materialsManager && materialsUI) {
                materialsUI.renderMaterialsSection(); // Render the section structure
                materialsManager.loadMaterials(); // Load data and render table within the section
                materialsUI.initEventListeners(materialsManager); // Initialize UI event listeners
            }
            break;
        case 'projects':
            if (projectsManager) {
                projectsUI.renderProjectsSection(); // Render the section structure
                projectsManager.loadProjects();
                projectsUI.initEventListeners(); // Initialize UI event listeners
            }
            break;
        case 'inventory':
            if (inventoryManager && inventoryUI) {
                inventoryUI.renderInventorySection(); // Render the section structure
                inventoryManager.loadInventoryData(); // Load data and render tables within the section
            }
            break;
        case 'reports':
            if (reportsManager && reportsUI) {
                reportsUI.renderReportsSection(); // Render the section structure
                // Reports don't have a main load function, individual reports are generated on demand
            }
            break;
        case 'users':
            if (usersManager && usersUI) {
                usersUI.renderUsersSection(); // Render the section structure
                usersManager.loadUsers(); // Load data and render table within the section
                usersManager.init(); // Assuming usersManager has an init method for event listeners
            }
            break;
        // Add other sections as needed
    }
}