from backend.domains.auth.repository import AuthRepository
from backend.shared.auth import AuthService
from backend.shared.validators import Validators
import logging

# Configurar logger
auth_service_logger = logging.getLogger(__name__)

class AuthDomainService:
    """Authentication domain service layer"""
    
    def __init__(self):
        self.repository = AuthRepository()
        self.auth_service = AuthService()
    
    def login(self, username, password):
        """Authenticate user credentials against database"""
        try:
            # Get user from database
            user = self.repository.get_user_by_username(username)
            
            if not user:
                auth_service_logger.warning(f"Login attempt with non-existent username: {username}")
                return {
                    'success': False,
                    'message': 'Credenciales inválidas'
                }
            
            if not user['is_active']:
                auth_service_logger.warning(f"Login attempt by inactive user: {username}")
                return {
                    'success': False,
                    'message': 'Usuario inactivo'
                }
            
            # Check password (plain text comparison as requested)
            if not self.auth_service.check_password(user['password_hash'], password):
                auth_service_logger.warning(f"Failed login attempt for user: {username}")
                return {
                    'success': False,
                    'message': 'Credenciales inválidas'
                }
            
            auth_service_logger.info(f"Successful login for user: {username}")
            
            # Return user data without sensitive information
            return {
                'success': True,
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'nombre_completo': user['full_name'],
                    'role': user['role']
                }
            }
        except Exception as e:
            auth_service_logger.error(f"Error during login for user {username}: {e}")
            return {
                'success': False,
                'message': 'Error de conexión. Inténtalo de nuevo.'
            }
    
    def register_user(self, user_data):
        """Register new user in database"""
        try:
            # Validate required fields
            required_fields = ['username', 'password', 'nombre_completo', 'role']
            for field in required_fields:
                if field not in user_data or not user_data[field]:
                    return {
                        'success': False,
                        'message': f'El campo {field} es requerido'
                    }
            
            # Check if username already exists
            if self.repository.username_exists(user_data['username']):
                return {
                    'success': False,
                    'message': 'El nombre de usuario ya existe'
                }
            
            # Hash password
            password_hash = self.auth_service.hash_password(user_data['password'])
            
            # Map role name to role ID
            role_mapping = {
                'Administrador': 3,
                'Jefe de Almacén': 1,
                'Encargado de Proyecto': 2
            }
            
            id_rol = role_mapping.get(user_data['role'])
            if not id_rol:
                return {
                    'success': False,
                    'message': 'Rol inválido'
                }
            
            # Create user data for database
            db_user_data = {
                'username': user_data['username'],
                'password_hash': password_hash,
                'nombre_completo': user_data['nombre_completo'],
                'id_rol': id_rol
            }
            
            # Insert user into database
            user_id = self.repository.create_user(db_user_data)
            
            auth_service_logger.info(f"New user registered: {user_data['username']}")
            
            return {
                'success': True,
                'message': 'Usuario creado exitosamente'
            }
        except Exception as e:
            auth_service_logger.error(f"Error registering user: {e}")
            return {
                'success': False,
                'message': 'Error al crear usuario'
            }
    
    def get_user_profile(self, user_id):
        """Get user profile information from database"""
        try:
            user = self.repository.get_user_by_id(user_id)
            
            if not user:
                return {
                    'success': False,
                    'message': 'Usuario no encontrado'
                }
            
            return {
                'success': True,
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'nombre_completo': user['full_name'],
                    'role': user['role']
                }
            }
        except Exception as e:
            auth_service_logger.error(f"Error getting user profile for user {user_id}: {e}")
            return {
                'success': False,
                'message': 'Error al obtener perfil de usuario'
            }
    
    def update_user_profile(self, user_id, user_data):
        """Update user profile in database"""
        try:
            # Validate required fields
            if 'nombre_completo' not in user_data or not user_data['nombre_completo']:
                return {
                    'success': False,
                    'message': 'El nombre completo es requerido'
                }
            
            # Check if user exists
            existing_user = self.repository.get_user_by_id(user_id)
            if not existing_user:
                return {
                    'success': False,
                    'message': 'Usuario no encontrado'
                }
            
            # Map role name to role ID
            role_mapping = {
                'Administrador': 3,
                'Jefe de Almacén': 1,
                'Encargado de Proyecto': 2
            }
            
            id_rol = role_mapping.get(user_data.get('role', existing_user['role']))
            if not id_rol:
                return {
                    'success': False,
                    'message': 'Rol inválido'
                }
            
            # Update user data
            update_data = {
                'nombre_completo': user_data['nombre_completo'],
                'id_rol': id_rol
            }
            
            success = self.repository.update_user(user_id, update_data)
            
            if success:
                auth_service_logger.info(f"User profile updated: {user_id}")
                return {
                    'success': True,
                    'message': 'Perfil actualizado exitosamente'
                }
            else:
                return {
                    'success': False,
                    'message': 'Error al actualizar perfil'
                }
        except Exception as e:
            auth_service_logger.error(f"Error updating user profile for user {user_id}: {e}")
            return {
                'success': False,
                'message': 'Error al actualizar perfil'
            }
    
    def change_password(self, user_id, current_password, new_password):
        """Change user password in database"""
        try:
            # Get user with current password
            user = self.repository.get_user_by_id_with_password(user_id)
            
            if not user:
                return {
                    'success': False,
                    'message': 'Usuario no encontrado'
                }
            
            # Verify current password
            if not self.auth_service.check_password(user['password_hash'], current_password):
                return {
                    'success': False,
                    'message': 'Contraseña actual incorrecta'
                }
            
            # Hash new password
            new_password_hash = self.auth_service.hash_password(new_password)
            
            # Update password
            success = self.repository.update_password(user_id, new_password_hash)
            
            if success:
                auth_service_logger.info(f"Password changed for user: {user_id}")
                return {
                    'success': True,
                    'message': 'Contraseña cambiada exitosamente'
                }
            else:
                return {
                    'success': False,
                    'message': 'Error al cambiar contraseña'
                }
        except Exception as e:
            auth_service_logger.error(f"Error changing password for user {user_id}: {e}")
            return {
                'success': False,
                'message': 'Error al cambiar contraseña'
            }
    
    def get_all_users(self):
        """Get all active users from database"""
        try:
            users = self.repository.get_all_users()
            
            return {
                'success': True,
                'users': users
            }
        except Exception as e:
            auth_service_logger.error(f"Error getting all users: {e}")
            return {
                'success': False,
                'message': 'Error al obtener usuarios'
            }
    
    def update_user(self, user_id, user_data):
        """Update any user (admin only)"""
        try:
            # Validate required fields
            if not user_data.get('username'):
                return {
                    'success': False,
                    'message': 'El nombre de usuario es requerido'
                }
            
            # Check if user exists
            existing_user = self.repository.get_user_by_id(user_id)
            if not existing_user:
                return {
                    'success': False,
                    'message': 'Usuario no encontrado'
                }
            
            # Check if username is already taken by another user
            if user_data.get('username') != existing_user['username']:
                username_check = self.repository.get_user_by_username(user_data['username'])
                if username_check:
                    return {
                        'success': False,
                        'message': 'El nombre de usuario ya está en uso'
                    }
            
            # Map role name to role ID
            role_mapping = {
                'Administrador': 3,
                'Jefe de Almacén': 1,
                'Encargado de Proyecto': 2,
                'Almacenista': 1,
                'Jefe de Proyecto': 2,
                'Usuario': 2
            }
            
            role_name = user_data.get('role', existing_user['role'])
            id_rol = role_mapping.get(role_name)
            if not id_rol:
                return {
                    'success': False,
                    'message': 'Rol inválido'
                }
            
            # Prepare update data for repository
            update_data = {
                'nombre_completo': user_data.get('nombre_completo', existing_user['nombre_completo']),
                'id_rol': id_rol
            }
            
            # Update password if provided
            if user_data.get('password'):
                password_hash = self.auth_service.hash_password(user_data['password'])
                self.repository.update_password(user_id, password_hash)
            
            # Update user in database
            success = self.repository.update_user(user_id, update_data)
            
            if success:
                auth_service_logger.info(f"User {user_id} updated by admin")
                return {
                    'success': True,
                    'message': 'Usuario actualizado exitosamente'
                }
            else:
                return {
                    'success': False,
                    'message': 'Error al actualizar usuario'
                }
                
        except Exception as e:
            auth_service_logger.error(f"Error updating user {user_id}: {e}")
            return {
                'success': False,
                'message': 'Error al actualizar usuario'
            }
    
    def delete_user(self, user_id):
        """Delete any user (admin only)"""
        try:
            # Check if user exists
            existing_user = self.repository.get_user_by_id(user_id)
            if not existing_user:
                return {
                    'success': False,
                    'message': 'Usuario no encontrado'
                }
            
            # Prevent self-deletion
            # Note: In a real implementation, you'd get the current user ID from the request context
            # For now, we'll just proceed with the deletion
            
            # Delete user from database
            success = self.repository.delete_user(user_id)
            
            if success:
                auth_service_logger.info(f"User {user_id} deleted by admin")
                return {
                    'success': True,
                    'message': 'Usuario eliminado exitosamente'
                }
            else:
                return {
                    'success': False,
                    'message': 'Error al eliminar usuario'
                }
                
        except Exception as e:
            auth_service_logger.error(f"Error deleting user {user_id}: {e}")
            return {
                'success': False,
                'message': 'Error al eliminar usuario'
            }
