from flask import Blueprint, request, jsonify
from backend.domains.inventory.service import InventoryService
from backend.shared.auth import login_required, role_required

inventory_bp = Blueprint('inventory', __name__, url_prefix='/api/inventory')
inventory_service = InventoryService()

@inventory_bp.route('/ingress', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_material_ingress():
    """Create material ingress"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        user_id = request.current_user['user_id']
        result = inventory_service.create_material_ingress(data, user_id)
        
        if result['success']:
            return jsonify({
                'message': result['message'],
                'ingress_number': result['ingress_number']
            }), 201
        else:
            if 'errors' in result:
                return jsonify({'errors': result['errors']}), 400
            else:
                return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@inventory_bp.route('/egress', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_material_egress():
    """Create material egress"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        user_id = request.current_user['user_id']
        result = inventory_service.create_material_egress(data, user_id)
        
        if result['success']:
            return jsonify({
                'message': result['message'],
                'egress_number': result['egress_number']
            }), 201
        else:
            if 'errors' in result:
                return jsonify({'errors': result['errors']}), 400
            else:
                return jsonify({'error': result['message']}), 400
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@inventory_bp.route('/ingress', methods=['GET'])
@login_required
def get_material_ingress_list():
    """Get material ingress list"""
    try:
        filters = {}
        if request.args.get('material_id'):
            filters['material_id'] = request.args.get('material_id')
        if request.args.get('date_from'):
            filters['date_from'] = request.args.get('date_from')
        if request.args.get('date_to'):
            filters['date_to'] = request.args.get('date_to')
        
        result = inventory_service.get_material_ingress_list(filters)
        return jsonify(result['ingress_list']), 200
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@inventory_bp.route('/egress', methods=['GET'])
@login_required
def get_material_egress_list():
    """Get material egress list"""
    try:
        filters = {}
        if request.args.get('material_id'):
            filters['material_id'] = request.args.get('material_id')
        if request.args.get('project_id'):
            filters['project_id'] = request.args.get('project_id')
        if request.args.get('date_from'):
            filters['date_from'] = request.args.get('date_from')
        if request.args.get('date_to'):
            filters['date_to'] = request.args.get('date_to')
        
        result = inventory_service.get_material_egress_list(filters)
        return jsonify(result['egress_list']), 200
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

@inventory_bp.route('/stock', methods=['GET'])
@login_required
def get_all_stock():
    """Get current stock for all materials"""
    try:
        result = inventory_service.get_all_stock()
        if not result.get('success'):
            return jsonify({'error': result.get('message', 'Failed to get stock')}), 500
            
        # Formatear la respuesta para el frontend
        stock_list = result.get('stock_list', [])
        formatted_stock = [{
            'material_id': item.get('id_material'),
            'material_name': item.get('nombre_material'),
            'material_code': item.get('codigo'),
            'current_stock': item.get('stock_actual', 0),
            'minimum_stock': item.get('stock_minimo', 0),
            'unit': item.get('unidad_medida', 'un'),
            'warehouse': item.get('nombre_almacen', 'Principal'),
            'last_updated': item.get('ultima_actualizacion')
        } for item in stock_list]
        
        return jsonify({
            'success': True,
            'data': formatted_stock
        }), 200
        
    except Exception as e:
        print(f"Error in get_all_stock: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'Internal server error',
            'details': str(e)
        }), 500

@inventory_bp.route('/stock/<int:material_id>', methods=['GET'])
@login_required
def get_current_stock(material_id):
    """Get current stock for a material"""
    try:
        result = inventory_service.get_current_stock(material_id)
        return jsonify(result['stock']), 200
    
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500
