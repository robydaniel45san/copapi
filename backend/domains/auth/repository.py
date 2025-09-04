from backend.shared.database import db
from backend.shared.validators import Validators
import logging

# Configurar logger
auth_repo_logger = logging.getLogger(__name__)

class AuthRepository:
    """Authentication repository layer"""
    
    def get_user_by_username(self, username):
        """Get user by username from database"""
        try:
            query = """
                SELECT u.id_usuario as id, u.login as username, u.password_hash, 
                       u.nombre_completo as nombre_completo, r.nombre_rol as role, u.activo as is_active
                FROM Usuarios u
                JOIN Roles r ON u.id_rol = r.id_rol
                WHERE u.login = %s AND u.activo = TRUE
            """
            user = db.fetch_one(query, (username,))
            return user
        except Exception as e:
            auth_repo_logger.error(f"Error getting user by username {username}: {e}")
            return None
    
    def get_user_by_id(self, user_id):
        """Get user by ID from database"""
        try:
            query = """
                SELECT u.id_usuario as id, u.login as username, u.nombre_completo as nombre_completo, 
                       r.nombre_rol as role, u.activo as is_active
                FROM Usuarios u
                JOIN Roles r ON u.id_rol = r.id_rol
                WHERE u.id_usuario = %s AND u.activo = TRUE
            """
            user = db.fetch_one(query, (user_id,))
            return user
        except Exception as e:
            auth_repo_logger.error(f"Error getting user by ID {user_id}: {e}")
            return None
    
    def get_user_by_id_with_password(self, user_id):
        """Get user by ID including password hash from database"""
        try:
            query = """
                SELECT u.id_usuario as id, u.login as username, u.password_hash, 
                       u.nombre_completo as nombre_completo, r.nombre_rol as role, u.activo as is_active
                FROM Usuarios u
                JOIN Roles r ON u.id_rol = r.id_rol
                WHERE u.id_usuario = %s AND u.activo = TRUE
            """
            user = db.fetch_one(query, (user_id,))
            return user
        except Exception as e:
            auth_repo_logger.error(f"Error getting user by ID with password {user_id}: {e}")
            return None
    
    def create_user(self, user_data):
        """Create new user in database"""
        try:
            query = """
                INSERT INTO Usuarios (nombre_completo, login, password_hash, fecha_caducidad_password, id_rol, activo)
                VALUES (%s, %s, %s, DATE_ADD(CURDATE(), INTERVAL 90 DAY), %s, TRUE)
            """
            params = (
                user_data['nombre_completo'],
                user_data['username'],
                user_data['password_hash'],
                user_data['id_rol']
            )
            user_id = db.execute(query, params, return_id=True)
            return user_id
        except Exception as e:
            auth_repo_logger.error(f"Error creating user: {e}")
            raise
    
    def update_user(self, user_id, user_data):
        """Update user information in database"""
        try:
            query = """
                UPDATE Usuarios 
                SET nombre_completo = %s, id_rol = %s
                WHERE id_usuario = %s
            """
            params = (user_data['nombre_completo'], user_data['id_rol'], user_id)
            rows_affected = db.execute(query, params)
            return rows_affected > 0
        except Exception as e:
            auth_repo_logger.error(f"Error updating user {user_id}: {e}")
            raise
    
    def update_password(self, user_id, password_hash):
        """Update user password in database"""
        try:
            query = """
                UPDATE Usuarios 
                SET password_hash = %s, fecha_caducidad_password = DATE_ADD(CURDATE(), INTERVAL 90 DAY)
                WHERE id_usuario = %s
            """
            params = (password_hash, user_id)
            rows_affected = db.execute(query, params)
            return rows_affected > 0
        except Exception as e:
            auth_repo_logger.error(f"Error updating password for user {user_id}: {e}")
            raise
    
    def get_all_users(self):
        """Get all active users from database"""
        try:
            query = """
                SELECT u.id_usuario as id, u.login as username, u.nombre_completo as nombre_completo, 
                       r.nombre_rol as role, u.activo as is_active
                FROM Usuarios u
                JOIN Roles r ON u.id_rol = r.id_rol
                WHERE u.activo = TRUE
                ORDER BY u.nombre_completo
            """
            users = db.fetch_all(query)
            return users
        except Exception as e:
            auth_repo_logger.error(f"Error getting all users: {e}")
            raise
    
    def username_exists(self, username, exclude_id=None):
        """Check if username already exists in database"""
        try:
            if exclude_id:
                query = "SELECT COUNT(*) as count FROM Usuarios WHERE login = %s AND id_usuario != %s"
                params = (username, exclude_id)
            else:
                query = "SELECT COUNT(*) as count FROM Usuarios WHERE login = %s"
                params = (username,)
            
            result = db.fetch_one(query, params)
            return result['count'] > 0
        except Exception as e:
            auth_repo_logger.error(f"Error checking username existence {username}: {e}")
            return False
    
    def email_exists(self, email, exclude_id=None):
        """Check if email already exists in database"""
        # Note: The current database schema doesn't have an email field in Usuarios table
        # This method is kept for future compatibility
        return False
    
    def delete_user(self, user_id):
        """Delete a user from database"""
        try:
            # Instead of deleting, we'll deactivate the user for data integrity
            query = "UPDATE Usuarios SET activo = FALSE WHERE id_usuario = %s"
            rows_affected = db.execute(query, (user_id,))
            
            if rows_affected > 0:
                auth_repo_logger.info(f"User {user_id} deactivated from database")
                return True
            else:
                auth_repo_logger.warning(f"User {user_id} not found for deactivation")
                return False
            
        except Exception as e:
            auth_repo_logger.error(f"Error deleting user {user_id}: {e}")
            return False
