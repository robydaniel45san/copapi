from backend.domains.auth.repository import AuthRepository
from backend.shared.auth import AuthService
from backend.shared.validators import Validators

class AuthDomainService:
    """Authentication domain service layer (authentication disabled)"""
    
    def __init__(self):
        self.repository = AuthRepository()
        self.auth_service = AuthService()
    
    def login(self, username, password):
        """Authenticate user and generate token (authentication disabled)"""
        return {
            'success': True,
            'token': 'dummy-token',
            'user': {
                'id': 1,
                'username': 'testuser',
                'role': 'Administrador'
            }
        }
    
    def register_user(self, user_data):
        """Register new user (authentication disabled)"""
        return {'success': True, 'message': 'User created successfully (authentication disabled)'}
    
    def get_user_profile(self, user_id):
        """Get user profile information (authentication disabled)"""
        return {'success': True, 'user': {'id': 1, 'username': 'testuser', 'role': 'Administrador'}}
    
    def update_user_profile(self, user_id, user_data):
        """Update user profile (authentication disabled)"""
        return {'success': True, 'message': 'Profile updated successfully (authentication disabled)'}
    
    def change_password(self, user_id, current_password, new_password):
        """Change user password (authentication disabled)"""
        return {'success': True, 'message': 'Password changed successfully (authentication disabled)'}
    
    def get_all_users(self):
        """Get all users (admin only) (authentication disabled)"""
        return {'success': True, 'users': [{'id': 1, 'username': 'testuser', 'role': 'Administrador', 'full_name': 'Usuario de Prueba'}]}
