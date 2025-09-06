// UI functions for the users domain
import { uiManager } from '../core/ui.js';

export const usersUI = {
    /**
     * Renders the entire users section.
     */
    renderUsersSection() {
        const usersSection = document.getElementById('users');
        if (!usersSection) {
            console.error('Users section not found.');
            return;
        }

        usersSection.innerHTML = /*html*/ `
            <div class="section-header">
                <h2>Gestión de Usuarios</h2>
                <div class="section-actions">
                    <button id="create-user-btn" class="btn btn-primary" title="Crear nuevo usuario" aria-label="Crear nuevo usuario">
                        <i class="fas fa-plus"></i> Nuevo Usuario
                    </button>
                </div>
            </div>
            
            <div id="users-table-container" class="table-container">
                <!-- Users table will be loaded here -->
            </div>
        `;

        // Add event listener for create user button
        setTimeout(() => {
            const createBtn = document.getElementById('create-user-btn');
            if (createBtn) {
                createBtn.addEventListener('click', () => {
                    if (window.usersManager) {
                        window.usersManager.showCreateUserModal();
                    } else {
                        console.error('usersManager not found on window object');
                    }
                });
            }
        }, 100);
    },

    /**
     * Render users table
     * @param {Array} users - Array of user objects
     */
    renderUsersTable(users) {
        const container = document.getElementById('users-table-container');
        if (!container) return;

        const columns = [
            { key: 'username', title: 'Usuario', sortable: true },
            { 
                key: 'nombre_completo', 
                title: 'Nombre Completo', 
                sortable: true,
                render: (value, row) => {
                    // Try both possible field names
                    return row.nombre_completo || row.full_name || '';
                }
            },
            { key: 'role', title: 'Rol', sortable: true },
            {
                key: 'actions',
                title: 'Acciones',
                render: (value, row) => /*html*/ `
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary edit-user-btn" data-user-id="${row.id}" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger delete-user-btn" data-user-id="${row.id}" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        const table = uiManager.createDataTable(users, columns);
        container.innerHTML = '';
        container.appendChild(table);

        // Add event listeners for action buttons
        setTimeout(() => {
            // Edit buttons
            const editButtons = container.querySelectorAll('.edit-user-btn');
            editButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const userId = parseInt(e.target.closest('.edit-user-btn').dataset.userId);
                    if (window.usersManager) {
                        window.usersManager.editUser(userId);
                    }
                });
            });

            // Delete buttons
            const deleteButtons = container.querySelectorAll('.delete-user-btn');
            deleteButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const userId = parseInt(e.target.closest('.delete-user-btn').dataset.userId);
                    if (window.usersManager) {
                        window.usersManager.deleteUser(userId);
                    }
                });
            });
        }, 100);
    },

    /**
     * Show create/edit user modal
     * @param {Object} user - User data (optional for edit)
     */
    showCreateUserModal(user = null) {
        const modalContent = /*html*/ `
            <form id="user-form" data-form="user">
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label class="form-label">Usuario *</label>
                            <input type="text" name="username" class="form-control" required data-label="Usuario" maxlength="50" value="${user ? user.username : ''}">
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label class="form-label">Nombre Completo *</label>
                            <input type="text" name="nombre_completo" class="form-control" required data-label="Nombre Completo" maxlength="100" value="${user ? (user.nombre_completo || user.full_name) : ''}">
                        </div>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-col">
                        <div class="form-group">
                            <label class="form-label">Contraseña ${user ? '(dejar en blanco para no cambiar)' : '*'}</label>
                            <input type="password" name="password" class="form-control" ${user ? '' : 'required'} data-label="Contraseña">
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="form-group">
                            <label class="form-label">Rol *</label>
                            <select name="role" class="form-control" required data-label="Rol">
                                <option value="">Seleccionar Rol</option>
                                <option value="Administrador" ${user && user.role === 'Administrador' ? 'selected' : ''}>Administrador</option>
                                <option value="Almacenista" ${user && user.role === 'Almacenista' ? 'selected' : ''}>Almacenista</option>
                                <option value="Jefe de Proyecto" ${user && user.role === 'Jefe de Proyecto' ? 'selected' : ''}>Jefe de Proyecto</option>
                                <option value="Usuario" ${user && user.role === 'Usuario' ? 'selected' : ''}>Usuario</option>
                            </select>
                        </div>
                    </div>
                </div>
            </form>
        `;

        const buttons = [
            { text: 'Cancelar', type: 'secondary', dismiss: true },
            { text: user ? 'Actualizar Usuario' : 'Crear Usuario', type: 'success', id: 'save-user-btn' }
        ];

        // Remove existing modal if it exists to prevent duplicate event listeners
        const existingModal = document.getElementById('user-modal');
        if (existingModal) {
            existingModal.remove();
        }

        uiManager.createModal('user-modal', user ? 'Editar Usuario' : 'Nuevo Usuario', modalContent, buttons);
        uiManager.showModal('user-modal');

        // Add event listener for save button
        setTimeout(() => {
            const saveBtn = document.getElementById('save-user-btn');
            console.log('Looking for save button...', saveBtn);
            console.log('Modal exists:', document.getElementById('user-modal'));
            console.log('Button text should be:', user ? 'Actualizar Usuario' : 'Crear Usuario');
            
            if (saveBtn) {
                console.log('Save button found, adding event listener');
                console.log('Button text:', saveBtn.textContent);
                console.log('Button ID:', saveBtn.id);
                
                // Remove any existing event listeners
                saveBtn.replaceWith(saveBtn.cloneNode(true));
                
                // Get the fresh button reference
                const freshSaveBtn = document.getElementById('save-user-btn');
                
                freshSaveBtn.addEventListener('click', (e) => {
                    console.log('Save button clicked');
                    e.preventDefault();
                    e.stopPropagation();
                    if (window.usersManager) {
                        console.log('Calling usersManager.saveUser()');
                        window.usersManager.saveUser();
                    } else {
                        console.error('usersManager not found on window object');
                        console.log('window object keys:', Object.keys(window));
                        console.log('usersManager available:', 'usersManager' in window);
                    }
                });
            } else {
                console.error('Save button not found in modal');
                console.log('Available buttons:', document.querySelectorAll('#user-modal button'));
                console.log('Modal HTML:', document.getElementById('user-modal')?.innerHTML);
            }
        }, 300);
    }
};