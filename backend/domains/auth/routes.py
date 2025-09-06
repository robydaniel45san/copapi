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
    """Endpoint para inicio de sesión"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400

        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400

        result = auth_service.login(username, password)

        if result['success']:
            return jsonify({
                'success': True,
                'message': 'Inicio de sesión exitoso',
                'user': result['user']
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': result['message']
            }), 401

    except Exception as e:
        auth_logger.error(f'Error en login: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Endpoint para cerrar sesión"""
    try:
        # In a real implementation, you would invalidate the token or session here
        # For now, we'll just return a success response
        return jsonify({
            'success': True,
            'message': 'Sesión cerrada exitosamente'
        }), 200
    except Exception as e:
        auth_logger.error(f'Error en logout: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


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
            return jsonify({'success': True, 'message': result['message']}), 201
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en register: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/profile', methods=['GET'])
@login_required
def get_profile():
    """Obtener perfil del usuario actual"""
    try:
        # Get current user from the request context (set by login_required decorator)
        current_user = getattr(request, 'current_user', None)
        if not current_user:
            return jsonify({'success': False, 'message': 'Usuario no autenticado'}), 401

        result = auth_service.get_user_profile(current_user['user_id'])

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 404

    except Exception as e:
        auth_logger.error(f'Error en get_profile: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/profile', methods=['PUT'])
@login_required
def update_profile():
    """Update current user profile"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        # Get current user from the request context
        current_user = getattr(request, 'current_user', None)
        if not current_user:
            return jsonify({'success': False, 'message': 'Usuario no autenticado'}), 401

        result = auth_service.update_user_profile(current_user['user_id'], data)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en update_profile: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/profile/<int:user_id>', methods=['PUT'])
@login_required
@role_required(['Administrador'])
def update_user_profile(user_id):
    """Update any user profile (admin only)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        result = auth_service.update_user(user_id, data)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en update_user_profile: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/change-password', methods=['POST'])
@login_required
def change_password():
    """Change user password"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        current_password = data.get('current_password')
        new_password = data.get('new_password')

        if not current_password or not new_password:
            return jsonify({'success': False, 'message': 'Current password and new password are required'}), 400

        # Get current user from the request context
        current_user = getattr(request, 'current_user', None)
        if not current_user:
            return jsonify({'success': False, 'message': 'Usuario no autenticado'}), 401

        result = auth_service.change_password(current_user['user_id'], current_password, new_password)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en change_password: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/users', methods=['GET'])
@login_required
@role_required(['Administrador'])
def get_all_users():
    """Get all users (admin only)"""
    try:
        result = auth_service.get_all_users()

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en get_all_users: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/users/<int:user_id>', methods=['PUT'])
@login_required
@role_required(['Administrador'])
def update_user(user_id):
    """Update any user (admin only)"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        result = auth_service.update_user(user_id, data)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en update_user: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/users/<int:user_id>', methods=['DELETE'])
@login_required
@role_required(['Administrador'])
def delete_user(user_id):
    """Delete any user (admin only)"""
    try:
        result = auth_service.delete_user(user_id)

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400

    except Exception as e:
        auth_logger.error(f'Error en delete_user: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/me', methods=['GET'])
@login_required
def get_current_user():
    """Get current user info"""
    try:
        # Get current user from the request context
        current_user = getattr(request, 'current_user', None)
        if not current_user:
            return jsonify({'success': False, 'message': 'Usuario no autenticado'}), 401

        result = auth_service.get_user_profile(current_user['user_id'])

        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 404

    except Exception as e:
        auth_logger.error(f'Error en get_current_user: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500


@auth_bp.route('/validate-token', methods=['POST'])
@login_required
def validate_token():
    """Validate current token"""
    try:
        # Get current user from the request context
        current_user = getattr(request, 'current_user', None)
        if not current_user:
            return jsonify({'valid': False, 'message': 'Token inválido'}), 401

        result = auth_service.get_user_profile(current_user['user_id'])

        if result['success']:
            return jsonify({
                'valid': True,
                'user': result['user']
            }), 200
        else:
            return jsonify({'valid': False, 'message': 'Token inválido'}), 401

    except Exception as e:
        auth_logger.error(f'Error en validate_token: {str(e)}', exc_info=True)
        return jsonify({'error': 'Internal server error'}), 500
