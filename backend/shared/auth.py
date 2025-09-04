import bcrypt
import logging
from functools import wraps
from flask import session, request, jsonify, current_app
from .database import db

# Configurar logger
auth_logger = logging.getLogger(__name__)

class AuthService:
    @staticmethod
    def hash_password(password):
        """Hash a password for storing."""
        salt = bcrypt.gensalt()
        return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

    @staticmethod
    def check_password(hashed_password, user_password):
        """Verify a stored password against one provided by user"""
        # For now, we'll just compare the passwords directly as per the new requirement
        return hashed_password == user_password
    
    @staticmethod
    def login_user(user):
        """Establece la sesión del usuario"""
        session['user_id'] = user['id']
        session['username'] = user['username']
        session['role'] = user['rol']
        session.permanent = True  # Hacer la sesión permanente
    
    @staticmethod
    def logout_user():
        """Cierra la sesión del usuario"""
        session.clear()
    
    @staticmethod
    def get_current_user():
        """Obtiene el usuario actual desde la sesión"""
        # Since authentication is disabled, always return a default user
        return {
            'id': 1,
            'username': 'testuser',
            'rol': 'Administrador'
        }
    
    @staticmethod
    def authenticate_user(username, password):
        """Autentica las credenciales del usuario"""
        # Since authentication is disabled, always return a default user
        return {
            'id': 1,
            'username': 'testuser',
            'rol': 'Administrador'
        }

def login_required(f):
    """Decorador para requerir autenticación"""
    @wraps(f)
    def decorated(*args, **kwargs):
        # For now, we'll check for a simple token in the header
        # In a real implementation, you would validate JWT tokens
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'message': 'Token de autenticación requerido'}), 401
        
        # Extract token (simple validation for now)
        token = auth_header.split(' ')[1]
        
        # For development, accept a simple token
        if token == 'dev-token':
            request.current_user = {
                'user_id': 1,
                'username': 'testuser',
                'role': 'Administrador',
                'nombre_completo': 'Usuario de Prueba'
            }
            return f(*args, **kwargs)
        
        # If you need real token validation, implement it here
        return jsonify({'success': False, 'message': 'Token inválido'}), 401
    
    return decorated

def role_required(roles):
    """Decorador para requerir roles específicos"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Get current user from request context
            current_user = getattr(request, 'current_user', None)
            
            if not current_user:
                return jsonify({'success': False, 'message': 'Usuario no autenticado'}), 401
            
            # Check if user has required role
            if current_user['role'] not in roles:
                return jsonify({'success': False, 'message': 'Permisos insuficientes'}), 403
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator
