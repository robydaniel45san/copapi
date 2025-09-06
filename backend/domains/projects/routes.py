from flask import Blueprint, request, jsonify
from backend.domains.projects.service import ProjectsService
from backend.shared.auth import login_required, role_required

projects_bp = Blueprint('projects', __name__, url_prefix='/api/projects')
projects_service = ProjectsService()

@projects_bp.route('', methods=['GET'], strict_slashes=False)
@projects_bp.route('/', methods=['GET'])
@login_required
def get_projects():
    """Get all projects"""
    try:
        include_inactive = request.args.get('include_inactive', 'false').lower() == 'true'
        result = projects_service.get_all_projects(include_inactive)
        return jsonify({'data': result['projects'], 'success': True}), 200
    
    except Exception as e:
        print(f"DEBUG - Projects error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': 'Internal server error'}), 500

@projects_bp.route('/<int:project_id>', methods=['GET'])
@login_required
def get_project(project_id):
    """Get project by ID"""
    try:
        result = projects_service.get_project_by_id(project_id)
        
        if result['success']:
            return jsonify(result['project']), 200
        else:
            return jsonify({'error': result['message']}), 404
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@projects_bp.route('', methods=['POST'])
@login_required
@role_required(['Administrador', 'Encargado de Proyecto'])
def create_project():
    """Create new project"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        result = projects_service.create_project(data)
        
        if result['success']:
            return jsonify({'message': result['message']}), 201
        else:
            if 'errors' in result:
                return jsonify({'errors': result['errors']}), 400
            else:
                return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@projects_bp.route('/<int:project_id>', methods=['PUT'])
@login_required
@role_required(['Administrador', 'Encargado de Proyecto'])
def update_project(project_id):
    """Update project"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        result = projects_service.update_project(project_id, data)
        
        if result['success']:
            return jsonify({'message': result['message']}), 200
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@projects_bp.route('/<int:project_id>', methods=['DELETE'])
@login_required
@role_required(['Administrador'])
def delete_project(project_id):
    """Delete project"""
    try:
        result = projects_service.delete_project(project_id)
        
        if result['success']:
            return jsonify({'message': result['message']}), 200
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500
