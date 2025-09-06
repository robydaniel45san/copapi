from flask import Blueprint, request, jsonify
from backend.domains.materials.service import MaterialsService
from backend.shared.auth import login_required, role_required

materials_bp = Blueprint('materials', __name__, url_prefix='/api/materials')
materials_service = MaterialsService()

@materials_bp.route('', methods=['GET'], strict_slashes=False)
@materials_bp.route('/', methods=['GET'])
@login_required
def get_materials():
    """Get all materials"""
    try:
        include_inactive = request.args.get('include_inactive', 'false').lower() == 'true'
        result = materials_service.get_all_materials(include_inactive)
        return jsonify({
            'success': True,
            'data': result['materials']
        }), 200
    
    except Exception as e:
        print(f"Error in get_materials: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('/<int:material_id>', methods=['GET'])
@login_required
def get_material(material_id):
    """Get material by ID"""
    try:
        result = materials_service.get_material_by_id(material_id)
        
        if result['success']:
            return jsonify(result['material']), 200
        else:
            return jsonify({'error': result['message']}), 404
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_material():
    """Create new material"""
    try:
        data = request.get_json()
        print(f"DEBUG - Create material request data: {data}")
        
        if not data:
            print("DEBUG - No data provided in request")
            return jsonify({'error': 'No data provided'}), 400
        
        result = materials_service.create_material(data)
        print(f"DEBUG - Service result: {result}")
        
        if result['success']:
            return jsonify({'message': result['message']}), 201
        else:
            if 'errors' in result:
                print(f"DEBUG - Validation errors: {result['errors']}")
                return jsonify({'errors': result['errors']}), 400
            else:
                print(f"DEBUG - Service error: {result['message']}")
                return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        print(f"DEBUG - Exception in create_material: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('/<int:material_id>', methods=['PUT'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def update_material(material_id):
    """Update material"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        result = materials_service.update_material(material_id, data)
        
        if result['success']:
            return jsonify({'message': result['message']}), 200
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('/<int:material_id>', methods=['DELETE'])
@login_required
@role_required(['Administrador'])
def delete_material(material_id):
    """Delete material"""
    try:
        result = materials_service.delete_material(material_id)
        
        if result['success']:
            return jsonify({'message': result['message']}), 200
        else:
            return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('/stock', methods=['GET'])
@login_required
def get_materials_with_stock():
    """Get materials with stock information"""
    try:
        result = materials_service.get_materials_with_stock()
        return jsonify(result['materials']), 200
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@materials_bp.route('/low-stock', methods=['GET'])
@login_required
def get_low_stock_materials():
    """Get materials with low stock"""
    try:
        result = materials_service.get_low_stock_materials()
        return jsonify(result['materials']), 200
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500
