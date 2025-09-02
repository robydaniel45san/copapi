// UI Utilities and Components
class UIManager {
    constructor() {
        this.modals = new Map();
        this.toasts = [];
    }

    // Toast notifications
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = /*html*/ `toast toast-${type}`;
        toast.innerHTML = /*html*/ `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Create toast container if it doesn't exist
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        container.appendChild(toast);

        // Auto remove after duration
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, duration);

        return toast;
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Modal management
    createModal(id, title, content, buttons = []) {
        const modal = document.createElement('div');
        modal.id = id;
        modal.className = 'modal';
        modal.innerHTML = /*html*/ `
            <div class="modal-backdrop"></div>
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4 class="modal-title">${title}</h4>
                        <button type="button" class="modal-close" data-dismiss="modal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${content}
                    </div>
                    <div class="modal-footer">
                        ${buttons.map(btn => `
                            <button type="button" class="btn btn-${btn.type || 'secondary'}" 
                                    ${btn.action ? `onclick="${btn.action}"` : ''} 
                                    ${btn.dismiss ? 'data-dismiss="modal"' : ''}>
                                ${btn.icon ? `<i class="fas fa-${btn.icon}"></i>` : ''}
                                ${btn.text}
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.modals.set(id, modal);

        // Add event listeners
        modal.addEventListener('click', (e) => {
            if (e.target.matches('.modal-backdrop') || e.target.matches('[data-dismiss="modal"]')) {
                this.closeModal(id);
            }
        });

        return modal;
    }

    showModal(id) {
        const modal = this.modals.get(id);
        if (modal) {
            modal.classList.add('show');
            document.body.classList.add('modal-open');
        }
    }

    closeModal(id) {
        const modal = this.modals.get(id);
        if (modal) {
            modal.classList.remove('show');
            document.body.classList.remove('modal-open');
        }
    }

    hideModal(id) {
        this.closeModal(id);
        setTimeout(() => this.removeModal(id), 300);
    }

    removeModal(id) {
        const modal = this.modals.get(id);
        if (modal) {
            modal.remove();
            this.modals.delete(id);
        }
    }

    // Loading states
    showLoading(element, text = 'Cargando...') {
        const loader = document.createElement('div');
        loader.className = 'loading-overlay';
        loader.innerHTML = /*html*/ `
            <div class="spinner"></div>
            <div class="loading-text">${text}</div>
        `;
        
        element.style.position = 'relative';
        element.appendChild(loader);
        return loader;
    }

    hideLoading(element) {
        const loader = element.querySelector('.loading-overlay');
        if (loader) {
            loader.remove();
        }
    }

    // Form validation
    validateForm(form) {
        const errors = [];
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                errors.push(`${input.dataset.label || input.name} es requerido`);
                input.classList.add('is-invalid');
            } else {
                input.classList.remove('is-invalid');
            }
        });

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    // Table utilities
    createDataTable(data, columns, options = {}) {
        const table = document.createElement('table');
        table.className = 'table table-striped';

        // Create header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        columns.forEach(col => {
            const th = document.createElement('th');
            th.textContent = col.title;
            if (col.sortable) {
                th.classList.add('sortable');
                th.addEventListener('click', () => this.sortTable(table, col.key));
            }
            headerRow.appendChild(th);
        });
        
        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Create body
        const tbody = document.createElement('tbody');
        
        // Asegurarse de que data sea un array
        const tableData = Array.isArray(data) ? data : [];
        
        if (tableData.length === 0) {
            // Mostrar mensaje cuando no hay datos
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = columns.length;
            td.className = 'text-center py-4';
            td.textContent = 'No hay datos disponibles';
            tr.appendChild(td);
            tbody.appendChild(tr);
        } else {
            // Procesar filas de datos
            tableData.forEach(row => {
                if (!row) return; // Saltar filas nulas o indefinidas
                
                const tr = document.createElement('tr');
                
                columns.forEach(col => {
                    const td = document.createElement('td');
                    
                    try {
                        if (col.render) {
                            td.innerHTML = col.render(row[col.key], row) || '';
                        } else {
                            td.textContent = (row[col.key] !== undefined && row[col.key] !== null) ? row[col.key] : '';
                        }
                    } catch (error) {
                        console.error('Error al renderizar celda:', error);
                        td.textContent = 'Error';
                    }
                    
                    tr.appendChild(td);
                });
                
                tbody.appendChild(tr);
            });
        }
        
        table.appendChild(tbody);
        return table;
    }

    // Pagination
    createPagination(totalItems, itemsPerPage, currentPage, onPageChange) {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const pagination = document.createElement('nav');
        pagination.className = 'pagination-nav';

        let paginationHTML = '<ul class="pagination">';
        
        // Previous button
        paginationHTML += /*html*/ `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">
                    <i class="fas fa-chevron-left"></i>
                </a>
            </li>
        `;

        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
                paginationHTML += /*html*/ `
                    <li class="page-item ${i === currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" data-page="${i}">${i}</a>
                    </li>
                `;
            } else if (i === currentPage - 3 || i === currentPage + 3) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }

        // Next button
        paginationHTML += /*html*/ `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">
                    <i class="fas fa-chevron-right"></i>
                </a>
            </li>
        `;

        paginationHTML += '</ul>';
        pagination.innerHTML = paginationHTML;

        // Add click handlers
        pagination.addEventListener('click', (e) => {
            e.preventDefault();
            if (e.target.matches('.page-link') && !e.target.closest('.disabled')) {
                const page = parseInt(e.target.dataset.page);
                if (page && page !== currentPage) {
                    onPageChange(page);
                }
            }
        });

        return pagination;
    }

    // Confirm dialog
    showConfirmDialog(title, message) {
        return new Promise((resolve) => {
            const modalId = 'confirm-modal';
            
            this.createModal(modalId, title, `<p>${message}</p>`, [
                {
                    text: 'Cancelar',
                    type: 'secondary',
                    dismiss: true,
                    action: `uiManager.resolveConfirm(false)`
                },
                {
                    text: 'Confirmar',
                    type: 'primary',
                    action: `uiManager.resolveConfirm(true)`
                }
            ]);

            this.confirmResolve = resolve;
            this.showModal(modalId);
        });
    }

    confirm(message, title = 'Confirmar') {
        return this.showConfirmDialog(title, message);
    }

    resolveConfirm(result) {
        if (this.confirmResolve) {
            this.confirmResolve(result);
            this.confirmResolve = null;
        }
        this.closeModal('confirm-modal');
        this.removeModal('confirm-modal');
    }

    // Format utilities
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP'
        }).format(amount);
    }

    formatDate(date) {
        if (!date) return '';
        return new Date(date).toLocaleDateString('es-CO');
    }

    formatDateTime(date) {
        if (!date) return '';
        return new Date(date).toLocaleString('es-CO');
    }

    // Application screen management
    showLoginScreen() {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
    }

    showMainApp() {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'grid'; // Assuming main app uses grid layout
    }
}

export const uiManager = new UIManager();
