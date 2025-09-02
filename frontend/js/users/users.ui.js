// UI functions for the users domain
const usersUI = {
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
                    <button onclick="usersManager.showCreateUserModal()" class="btn btn-primary" title="Crear nuevo usuario" aria-label="Crear nuevo usuario">
                        <i class="fas fa-plus"></i> Nuevo Usuario
                    </button>
                </div>
            </div>
            
            <div id="users-table-container" class="table-container">
                <!-- Users table will be loaded here -->
            </div>
        `;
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
            { key: 'nombre_completo', title: 'Nombre Completo', sortable: true },
            { key: 'role', title: 'Rol', sortable: true },
            {
                key: 'actions',
                title: 'Acciones',
                render: (value, row) => /*html*/ `
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="usersManager.editUser(${row.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="usersManager.deleteUser(${row.id})" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `
            }
        ];

        const table = uiManager.createDataTable(users, columns);
        container.innerHTML = '';
        container.appendChild(table);
    },

    /**
     * Show create/edit user modal
     * @param {Object} user - User data (optional for edit)
     */
    showCreateUserModal(user = null) {
        const modalContent = /*html*/ `
            <form id="user-form" data-form="user">
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Usuario *</label>
                            <input type="text" name="username" class="form-control" required data-label="Usuario" maxlength="50" value="${user ? user.username : ''}">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Nombre Completo *</label>
                            <input type="text" name="nombre_completo" class="form-control" required data-label="Nombre Completo" maxlength="100" value="${user ? user.nombre_completo : ''}">
                        </div>
                    </div>
                </div>
                <div class="row">
                    <div class="col-md-6">
                        <div class="form-group">
                            <label class="form-label">Contraseña ${user ? '(dejar en blanco para no cambiar)' : '*'}</label>
                            <input type="password" name="password" class="form-control" ${user ? '' : 'required'} data-label="Contraseña">
                        </div>
                    </div>
                    <div class="col-md-6">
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
            { text: user ? 'Actualizar Usuario' : 'Crear Usuario', type: 'success', action: 'usersManager.saveUser()' }
        ];

        uiManager.createModal('user-modal', user ? 'Editar Usuario' : 'Nuevo Usuario', modalContent, buttons);
        uiManager.showModal('user-modal');
    }
};