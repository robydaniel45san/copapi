// Users management logic
class UsersManager {
    constructor() {
        this.users = [];
        this.currentUser = null; // To store the user being edited
    }

    async loadUsers() {
        try {
            uiManager.showLoading(document.getElementById('users'));
            const response = await usersRequests.getUsers();
            
            if (response.success) {
                this.users = response.users || [];
                usersUI.renderUsersTable(this.users);
            } else {
                throw new Error(response.message || 'Error cargando usuarios');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            uiManager.showToast('Error cargando usuarios', 'error');
        } finally {
            uiManager.hideLoading(document.getElementById('users'));
        }
    }

    showCreateUserModal() {
        this.currentUser = null; // Clear current user for new creation
        usersUI.showCreateUserModal();
    }

    async saveUser() {
        const form = document.getElementById('user-form');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        const formData = new FormData(form);
        const userData = Object.fromEntries(formData.entries());

        try {
            let response;
            if (this.currentUser) {
                response = await usersRequests.updateUser(this.currentUser.id, userData);
            } else {
                response = await usersRequests.createUser(userData);
            }

            if (response.success) {
                uiManager.showToast(
                    this.currentUser ? 'Usuario actualizado exitosamente' : 'Usuario creado exitosamente',
                    'success'
                );
                uiManager.closeModal('user-modal');
                await this.loadUsers();
            } else {
                throw new Error(response.message || 'Error al guardar usuario');
            }
        } catch (error) {
            console.error('Error saving user:', error);
            uiManager.showToast('Error al guardar usuario: ' + error.message, 'error');
        }
    }

    async editUser(userId) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) {
                uiManager.showToast('Usuario no encontrado', 'error');
                return;
            }
            this.currentUser = user;
            usersUI.showCreateUserModal(user);
        } catch (error) {
            console.error('Error editing user:', error);
            uiManager.showToast('Error al editar usuario', 'error');
        }
    }

    async deleteUser(userId) {
        try {
            const user = this.users.find(u => u.id === userId);
            if (!user) {
                uiManager.showToast('Usuario no encontrado', 'error');
                return;
            }

            const confirmed = await uiManager.showConfirmDialog(
                '¿Eliminar Usuario?',
                `¿Está seguro que desea eliminar al usuario "${user.username}"?`
            );

            if (!confirmed) return;

            const response = await usersRequests.deleteUser(userId);
            
            if (response.success) {
                uiManager.showToast('Usuario eliminado exitosamente', 'success');
                await this.loadUsers();
            } else {
                throw new Error(response.message || 'Error al eliminar usuario');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            uiManager.showToast('Error al eliminar usuario: ' + error.message, 'error');
        }
    }

    init() {
        // Any initial setup or event listeners for the manager itself
        // For now, the UI handles most event listeners.
    }
}

// Global instance
window.usersManager = new UsersManager();