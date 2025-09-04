// Users management logic
import { uiManager } from '../core/ui.js';
import { usersUI } from './users.ui.js';
import { usersRequests } from './users.requests.js';

class UsersManager {
    constructor() {
        this.users = [];
        this.currentUser = null; // To store the user being edited
    }

    async loadUsers() {
        try {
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
        }
    }

    showCreateUserModal() {
        this.currentUser = null; // Clear current user for new creation
        usersUI.showCreateUserModal();
    }

    async saveUser() {
        console.log('saveUser called');
        const form = document.getElementById('user-form');
        
        if (!form) {
            console.error('Form not found');
            uiManager.showToast('Error: Formulario no encontrado', 'error');
            return;
        }

        console.log('Form found, validating...');
        const validation = uiManager.validateForm(form);

        if (!validation.isValid) {
            console.log('Validation failed:', validation.errors);
            uiManager.showToast(validation.errors.join('<br>'), 'error');
            return;
        }

        console.log('Validation passed, getting form data...');
        const formData = new FormData(form);
        const userData = Object.fromEntries(formData.entries());
        
        console.log('Form data:', userData);
        console.log('Current user for editing:', this.currentUser);

        try {
            let response;
            if (this.currentUser) {
                console.log('Updating user:', this.currentUser.id);
                console.log('Sending update request with data:', userData);
                console.log('Update endpoint:', `/api/auth/users/${this.currentUser.id}`);
                response = await usersRequests.updateUser(this.currentUser.id, userData);
            } else {
                console.log('Creating new user');
                response = await usersRequests.createUser(userData);
            }

            console.log('API response:', response);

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

            const confirmed = await uiManager.confirm(
                `¿Está seguro que desea eliminar al usuario "${user.username}"?`,
                'Confirmar Eliminación'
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
const usersManager = new UsersManager();
window.usersManager = usersManager;
export { usersManager };