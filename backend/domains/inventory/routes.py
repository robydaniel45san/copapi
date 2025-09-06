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

@inventory_bp.route('/dashboard', methods=['GET'])
@login_required
def get_inventory_dashboard():
    """Get inventory dashboard data"""
    try:
        result = inventory_service.get_dashboard_data()
        
        if result['success']:
            response_data = {
                'success': True,
                'data': result['dashboard']
            }
            if 'warning' in result:
                response_data['warning'] = result['warning']
            return jsonify(response_data), 200
        else:
            # Return empty but valid dashboard structure
            return jsonify({
                'success': True,
                'data': {
                    'metrics': {
                        'total_materials': 0,
                        'total_inventory_value': 0,
                        'low_stock_count': 0,
                        'total_movements_today': 0
                    },
                    'low_stock_alerts': [],
                    'recent_movements': []
                },
                'warning': 'Error cargando datos del dashboard'
            }), 200
    except Exception as e:
        print(f"Error in get_inventory_dashboard: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': True,
            'data': {
                'metrics': {
                    'total_materials': 0,
                    'total_inventory_value': 0,
                    'low_stock_count': 0,
                    'total_movements_today': 0
                },
                'low_stock_alerts': [],
                'recent_movements': []
            },
            'warning': 'Error cargando datos del dashboard'
        }), 200

@inventory_bp.route('/low-stock', methods=['GET'])
@login_required
def get_low_stock_materials():
    """Get materials with low stock"""
    try:
        threshold = request.args.get('threshold', 0.1, type=float)
        result = inventory_service.get_low_stock_materials(threshold)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['low_stock_items']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    except Exception as e:
        print(f"Error in get_low_stock_materials: {e}")
        return jsonify({
            'success': False,
            'error': 'Error interno del servidor'
        }), 500

@inventory_bp.route('/adjustments', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_inventory_adjustment():
    """Create inventory adjustment"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'error': 'No se proporcionaron datos'
            }), 400
        
        # Get current user ID
        current_user = getattr(request, 'current_user', None)
        user_id = current_user.get('user_id') if current_user else None
        
        if not user_id:
            return jsonify({
                'success': False,
                'error': 'Usuario no identificado'
            }), 401
        
        result = inventory_service.create_inventory_adjustment(data, user_id)
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': result['message'],
                'adjustment_id': result.get('adjustment_id')
            }), 201
        else:
            if 'errors' in result:
                return jsonify({
                    'success': False,
                    'error': result['message'],
                    'errors': result['errors']
                }), 400
            else:
                return jsonify({
                    'success': False,
                    'error': result['message']
                }), 400
    except Exception as e:
        print(f"Error in create_inventory_adjustment: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': 'Error interno del servidor'
        }), 500

@inventory_bp.route('/movements', methods=['GET'])
@login_required
def get_inventory_movements():
    """Get inventory movements with optional filters"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'material_id': request.args.get('material_id', type=int),
            'tipo_movimiento': request.args.get('tipo_movimiento'),
            'almacen_id': request.args.get('almacen_id', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = inventory_service.get_inventory_movements(filters if filters else None)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['movements']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    except Exception as e:
        print(f"Error in get_inventory_movements: {e}")
        return jsonify({
            'success': False,
            'error': 'Error interno del servidor'
        }), 500

@inventory_bp.route('/export/<report_type>', methods=['GET'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def export_inventory_report(report_type):
    """Export inventory report"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'material_id': request.args.get('material_id', type=int),
            'almacen_id': request.args.get('almacen_id', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = inventory_service.export_inventory_report(report_type, filters if filters else None)
        
        if result['success']:
            from flask import send_file
            import io
            
            # Create in-memory file
            output = io.StringIO()
            output.write(result['csv_content'])
            output.seek(0)
            
            # Convert to bytes for file response
            file_data = io.BytesIO()
            file_data.write(output.getvalue().encode('utf-8'))
            file_data.seek(0)
            
            return send_file(
                file_data,
                mimetype='text/csv',
                as_attachment=True,
                download_name=result['filename']
            )
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    except Exception as e:
        print(f"Error in export_inventory_report: {e}")
        return jsonify({
            'success': False,
            'error': 'Error exportando reporte'
        }), 500
