from flask import Blueprint, request, jsonify
from backend.domains.auth.service import AuthDomainService
from backend.shared.auth import login_required, role_required, AuthService
import logging

# Logger para autenticación
auth_logger = logging.getLogger("auth")
auth_logger.setLevel(logging.INFO)
if not auth_logger.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter(
        '%(asctime)s - %(levelname)s - %(message)s'
    )
    handler.setFormatter(formatter)
    auth_logger.addHandler(handler)

# Blueprint y servicio
auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')
auth_service = AuthDomainService()


@auth_bp.route('/login', methods=['POST'])
def login():
    """Endpoint para inicio de sesión (autenticación deshabilitada)"""
    return jsonify({
        'success': True,
        'message': 'Inicio de sesión exitoso (autenticación deshabilitada)',
        'user': {
            'id': 1,
            'username': 'testuser',
            'role': 'Administrador'
        }
    }), 200


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Endpoint para cerrar sesión (deshabilitado)"""
    return jsonify({
        'success': True,
        'message': 'Sesión cerrada (autenticación deshabilitada)'
    }), 200


@auth_bp.route('/register', methods=['POST'])
@login_required
@role_required(['Administrador'])
def register():
    """Register new user (admin only)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        result = auth_service.register_user(data)

        if result['success']:
            return jsonify({'message': result['message']}), 201
        else:
            if 'errors' in result:
                return jsonify({'errors': result['errors']}), 400
            else:
                return jsonify({'error': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en register: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/profile', methods=['GET'])
@login_required
def get_profile():
    """Obtener perfil del usuario actual (autenticación deshabilitada)"""
    return jsonify({
        'success': True,
        'user': {
            'id': 1,
            'username': 'testuser',
            'role': 'Administrador'
        }
    }), 200


@auth_bp.route('/profile', methods=['PUT'])
@login_required
def update_profile():
    """Update current user profile (autenticación deshabilitada)"""
    return jsonify({
        'success': True,
        'message': 'Perfil actualizado (autenticación deshabilitada)'
    }), 200


@auth_bp.route('/change-password', methods=['POST'])
@login_required
def change_password():
    """Change user password (autenticación deshabilitada)"""
    return jsonify({
        'success': True,
        'message': 'Contraseña cambiada (autenticación deshabilitada)'
    }), 200


@auth_bp.route('/users', methods=['GET'])
@login_required
@role_required(['Administrador'])
def get_all_users():
    """Get all users (admin only) (autenticación deshabilitada)"""
    return jsonify([
        {'id': 1, 'username': 'testuser', 'role': 'Administrador', 'full_name': 'Usuario de Prueba'}
    ]), 200


@auth_bp.route('/me', methods=['GET'])
@login_required
def get_current_user():
    """Get current user info (autenticación deshabilitada)"""
    return jsonify({
        'success': True,
        'user': {
            'id': 1,
            'username': 'testuser',
            'role': 'Administrador',
            'nombre_completo': 'Usuario de Prueba'
        }
    }), 200


@auth_bp.route('/validate-token', methods=['POST'])
@login_required
def validate_token():
    """Validate current token (autenticación deshabilitada)"""
    return jsonify({
        'valid': True,
        'user': {
            'id': 1,
            'username': 'testuser',
            'role': 'Administrador'
        }
    }), 200
