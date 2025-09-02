// UI functions for reports domain
import { uiManager } from '../core/ui.js';

export const reportsUI = {
    /**
     * Renders the entire reports section.
     */
    renderReportsSection() {
        const reportsSection = document.getElementById('reports');
        if (!reportsSection) {
            console.error('Reports section not found.');
            return;
        }

        reportsSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Reportes y Análisis</h2>
            </div>
            
            <div class="reports-grid">
                <div class="report-card">
                    <div class="report-icon">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <h3>Reporte de Inventario</h3>
                    <p>Estado actual del stock por material con valorización</p>
                    <button onclick="reportsManager.generateInventoryReport()" class="btn btn-primary" title="Generar reporte de inventario" aria-label="Generar reporte de inventario">Generar</button>
                </div>
                <div class="report-card">
                    <div class="report-icon">
                        <i class="fas fa-exchange-alt"></i>
                    </div>
                    <h3>Kardex de Materiales</h3>
                    <p>Movimientos detallados por material en rangos de fechas</p>
                    <button onclick="reportsManager.generateKardexReport()" class="btn btn-primary" title="Generar kardex de materiales" aria-label="Generar kardex de materiales">Generar</button>
                </div>
                <div class="report-card">
                    <div class="report-icon">
                        <i class="fas fa-project-diagram"></i>
                    </div>
                    <h3>Consumo por Proyecto</h3>
                    <p>Materiales utilizados por proyecto con costos asociados</p>
                    <button onclick="reportsManager.generateProjectConsumptionReport()" class="btn btn-primary" title="Generar reporte de consumo por proyecto" aria-label="Generar reporte de consumo por proyecto">Generar</button>
                </div>
                <div class="report-card">
                    <div class="report-icon">
                        <i class="fas fa-calendar-alt"></i>
                    </div>
                    <h3>Resumen Mensual</h3>
                    <p>Resumen de movimientos e indicadores del mes actual</p>
                    <button onclick="reportsManager.generateMonthlyReport()" class="btn btn-primary" title="Generar resumen mensual" aria-label="Generar resumen mensual">Generar</button>
                </div>
            </div>
        `;
    },

    /**
     * Show inventory report modal
     * @param {Object} data - Inventory report data
     */
    showInventoryReportModal(data) {
        const modalContent = /*html*/ `
            <div class="report-container">
                <div class="report-header text-center mb-4">
                    <h4>REPORTE DE INVENTARIO</h4>
                    <p>Fecha: ${uiManager.formatDate(new Date())}</p>
                </div>
                <div class="report-summary mb-4">
                    <div class="row">
                        <div class="col-md-3">
                            <div class="stat-card">
                                <div class="stat-value">${data.total_materials || 0}</div>
                                <div class="stat-label">Total Materiales</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-card">
                                <div class="stat-value">${uiManager.formatCurrency(data.total_value || 0)}</div>
                                <div class="stat-label">Valor Total</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-card">
                                <div class="stat-value">${data.low_stock_count || 0}</div>
                                <div class="stat-label">Stock Bajo</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="stat-card">
                                <div class="stat-value">${data.active_projects || 0}</div>
                                <div class="stat-label">Proyectos Activos</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Material</th>
                                <th>Código</th>
                                <th>Descripción</th>
                                <th>Stock Actual</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(data.materials || []).map(material => `
                                <tr>
                                    <td>${material.nombre_material}</td>
                                    <td>${material.codigo}</td>
                                    <td>${material.descripcion || 'N/A'}</td>
                                    <td><span class="badge badge-info">${material.stock_actual}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true },
            { text: 'Imprimir', type: 'primary', action: 'reportsUI.printReport()' }
        ];

        uiManager.createModal('inventory-report-modal', 'Reporte de Inventario', modalContent, buttons, 'xl');
        uiManager.showModal('inventory-report-modal');
    },

    /**
     * Show low stock report modal
     * @param {Object} data - Low stock report data
     */
    showLowStockReportModal(data) {
        const modalContent = /*html*/ `
            <div class="report-container">
                <div class="report-header text-center mb-4">
                    <h4>REPORTE DE STOCK BAJO</h4>
                    <p>Fecha: ${uiManager.formatDate(new Date())}</p>
                </div>
                <div class="alert alert-warning mb-4">
                    <h5><i class="fas fa-exclamation-triangle"></i> ${data.total_materials || 0} materiales requieren atención</h5>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Material</th>
                                <th>Código</th>
                                <th>Stock Actual</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(data.materials || []).map(material => `
                                <tr>
                                    <td>${material.nombre_material}</td>
                                    <td>${material.codigo}</td>
                                    <td><span class="badge badge-info">${material.stock_actual}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true },
            { text: 'Imprimir', type: 'primary', action: 'reportsUI.printReport()' }
        ];

        uiManager.createModal('low-stock-report-modal', 'Reporte de Stock Bajo', modalContent, buttons, 'xl');
        uiManager.showModal('low-stock-report-modal');
    },

    /**
     * Show movements report modal
     * @param {Object} data - Movements report data
     */
    showMovementsReportModal(data) {
        const modalContent = /*html*/ `
            <div class="report-container">
                <div class="report-header text-center mb-4">
                    <h4>REPORTE DE MOVIMIENTOS</h4>
                    <p>Fecha: ${uiManager.formatDate(new Date())}</p>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Tipo</th>
                                <th>Material</th>
                                <th>Cantidad</th>
                                <th>Proyecto</th>
                                <th>Usuario</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(data.movements || []).map(movement => `
                                <tr>
                                    <td>${uiManager.formatDate(movement.fecha_movimiento)}</td>
                                    <td><span class="badge badge-${movement.tipo_movimiento === 'Ingreso por Compra' ? 'success' : 'danger'}">${movement.tipo_movimiento}</span></td>
                                    <td>${movement.nombre_material}</td>
                                    <td>${movement.cantidad}</td>
                                    <td>${movement.id_proyecto || 'N/A'}</td>
                                    <td>${movement.usuario}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true },
            { text: 'Imprimir', type: 'primary', action: 'reportsUI.printReport()' }
        ];

        uiManager.createModal('movements-report-modal', 'Reporte de Movimientos', modalContent, buttons, 'xl');
        uiManager.showModal('movements-report-modal');
    },

    /**
     * Show projects report modal
     * @param {Object} data - Projects report data
     */
    showProjectsReportModal(data) {
        const modalContent = /*html*/ `
            <div class="report-container">
                <div class="report-header text-center mb-4">
                    <h4>REPORTE DE PROYECTOS</h4>
                    <p>Fecha: ${uiManager.formatDate(new Date())}</p>
                </div>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Proyecto</th>
                                <th>Estado</th>
                                <th>Fecha Inicio</th>
                                <th>Fecha Fin</th>
                                <th>Materiales Asignados</th>
                                <th>Costo Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(data.projects || []).map(project => `
                                <tr>
                                    <td>${project.nombre}</td>
                                    <td><span class="badge badge-${project.estado === 'ACTIVO' ? 'success' : project.estado === 'COMPLETADO' ? 'primary' : 'secondary'}">${project.estado}</span></td>
                                    <td>${uiManager.formatDate(project.fecha_inicio)}</td>
                                    <td>${project.fecha_fin ? uiManager.formatDate(project.fecha_fin) : 'N/A'}</td>
                                    <td>${project.materiales_count || 0}</td>
                                    <td>${uiManager.formatCurrency(project.costo_total || 0)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        const buttons = [
            { text: 'Cerrar', type: 'secondary', dismiss: true },
            { text: 'Imprimir', type: 'primary', action: 'reportsUI.printReport()' }
        ];

        uiManager.createModal('projects-report-modal', 'Reporte de Proyectos', modalContent, buttons, 'xl');
        uiManager.showModal('projects-report-modal');
    },

    /**
     * Print the currently open report modal content
     */
    printReport() {
        const modal = document.querySelector('.modal.show .modal-content');
        if (!modal) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(/*html*/ `
            <html>
                <head>
                    <title>Reporte COPAPI</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .report-header { text-align: center; margin-bottom: 30px; }
                        .stat-card { border: 1px solid #ddd; padding: 10px; margin: 5px; text-align: center; }
                        .stat-value { font-size: 24px; font-weight: bold; }
                        .stat-label { font-size: 12px; color: #666; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .badge { padding: 2px 6px; border-radius: 3px; font-size: 11px; }
                        .badge-success { background-color: #d4edda; color: #155724; }
                        .badge-danger { background-color: #f8d7da; color: #721c24; }
                        .badge-warning { background-color: #fff3cd; color: #856404; }
                        .badge-info { background-color: #d1ecf1; color: #0c5460; }
                        .badge-primary { background-color: #d1ecf1; color: #004085; }
                        .badge-secondary { background-color: #e2e3e5; color: #383d41; }
                    </style>
                </head>
                <body>
                    ${modal.innerHTML}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }
};