from backend.config.database import db
from backend.shared.validators import Validators

class AuthRepository:
    """Authentication repository layer (authentication disabled)"""
    
    def get_user_by_username(self, username):
        """Get user by username (authentication disabled)"""
        return {'id': 1, 'username': 'testuser', 'password_hash': 'dummy_hash', 'full_name': 'Usuario de Prueba', 'role': 'Administrador', 'is_active': True}
    
    def get_user_by_id(self, user_id):
        """Get user by ID (authentication disabled)"""
        return {'id': 1, 'username': 'testuser', 'full_name': 'Usuario de Prueba', 'role': 'Administrador', 'is_active': True}
    
    def get_user_by_id_with_password(self, user_id):
        """Get user by ID including password hash (authentication disabled)"""
        return {'id': 1, 'username': 'testuser', 'password_hash': 'dummy_hash', 'full_name': 'Usuario de Prueba', 'role': 'Administrador', 'is_active': True}
    
    def create_user(self, user_data):
        """Create new user (authentication disabled)"""
        return True
    
    def update_user(self, user_id, user_data):
        """Update user information (authentication disabled)"""
        return True
    
    def update_password(self, user_id, password_hash):
        """Update user password (authentication disabled)"""
        return True
    
    def get_all_users(self):
        """Get all active users (authentication disabled)"""
        return [{'id': 1, 'username': 'testuser', 'full_name': 'Usuario de Prueba', 'role': 'Administrador', 'is_active': True}]
    
    def username_exists(self, username, exclude_id=None):
        """Check if username already exists (authentication disabled)"""
        return False
    
    def email_exists(self, email, exclude_id=None):
        """Check if email already exists (authentication disabled)"""
        return False
