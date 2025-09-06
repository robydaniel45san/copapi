from flask import Blueprint, request, jsonify, send_file
from backend.domains.salidas.service import SalidasService
from backend.shared.auth import login_required, role_required, AuthService
import csv
import io
from datetime import datetime

salidas_bp = Blueprint('salidas', __name__, url_prefix='/api/salidas')
salidas_service = SalidasService()

@salidas_bp.route('', methods=['GET'], strict_slashes=False)
@salidas_bp.route('/', methods=['GET'])
@login_required
def get_salidas():
    """Get all output movements with optional filters"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'id_proyecto': request.args.get('id_proyecto', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = salidas_service.get_all_salidas(filters if filters else None)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['salidas'],
                'total_registros': result['total_registros']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in get_salidas route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@salidas_bp.route('/<int:salida_id>', methods=['GET'])
@login_required
def get_salida(salida_id):
    """Get specific output movement by ID"""
    try:
        # Additional validation for ID parameter
        if not salida_id or not isinstance(salida_id, int) or salida_id <= 0:
            return jsonify({
                'success': False,
                'error': 'ID de salida inválido'
            }), 400
            
        result = salidas_service.get_salida_by_id(salida_id)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['salida']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 404 if result['message'] == 'Salida no encontrada' else 400
    
    except Exception as e:
        print(f"Error in get_salida route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@salidas_bp.route('', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_salida():
    """Create new output movement"""
    try:
        data = request.get_json()
        print(f"DEBUG - Create salida request data: {data}")
        
        if not data:
            print("DEBUG - No data provided in request")
            return jsonify({'success': False, 'error': 'No se proporcionaron datos'}), 400
        
        # Get current user ID
        current_user = getattr(request, 'current_user', None)
        user_id = current_user.get('user_id') if current_user else None
        
        if not user_id:
            return jsonify({'success': False, 'error': 'Usuario no identificado'}), 401
        
        result = salidas_service.create_salida(data, user_id)
        print(f"DEBUG - Service result: {result}")
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': result['message'],
                'salida_id': result.get('salida_id')
            }), 201
        else:
            if 'errors' in result:
                print(f"DEBUG - Validation errors: {result['errors']}")
                return jsonify({
                    'success': False,
                    'error': result['message'],
                    'errors': result['errors']
                }), 400
            else:
                print(f"DEBUG - Service error: {result['message']}")
                return jsonify({
                    'success': False,
                    'error': result['message']
                }), 400
    
    except Exception as e:
        print(f"DEBUG - Exception in create_salida route: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@salidas_bp.route('/materials/<int:almacen_id>', methods=['GET'])
@login_required
def get_available_materials(almacen_id):
    """Get available materials for a specific warehouse"""
    try:
        # Additional validation for ID parameter
        if not almacen_id or not isinstance(almacen_id, int) or almacen_id <= 0:
            return jsonify({
                'success': False,
                'error': 'ID de almacén inválido'
            }), 400
            
        result = salidas_service.get_available_materials(almacen_id)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['materials'],
                'total_materials': result['total_materials']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in get_available_materials route: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@salidas_bp.route('/stock-check', methods=['POST'])
@login_required
def check_stock():
    """Check stock availability for materials"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No se proporcionaron datos'}), 400
        
        id_almacen = data.get('id_almacen')
        id_material = data.get('id_material')
        cantidad = data.get('cantidad')
        
        result = salidas_service.check_stock_availability(id_almacen, id_material, cantidad)
        
        if result['success']:
            return jsonify({
                'success': True,
                'available': result['available'],
                'message': result['message']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in check_stock route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@salidas_bp.route('/dashboard', methods=['GET'])
@login_required
def get_salidas_dashboard():
    """Get dashboard data for salidas"""
    try:
        result = salidas_service.get_dashboard_data()
        
        if result['success']:
            response_data = {
                'success': True,
                'data': result['dashboard']
            }
            # Include warning if present
            if 'warning' in result:
                response_data['warning'] = result['warning']
            return jsonify(response_data), 200
        else:
            # Even on service error, return basic dashboard structure
            return jsonify({
                'success': True,  # Changed to success to not break frontend
                'data': {
                    'metrics': {
                        'salidas_hoy': 0,
                        'total_salidas': 0,
                        'proyectos_activos': 0,
                        'total_materiales_diferentes': 0
                    },
                    'salidas_recientes': []
                },
                'warning': 'No se pudieron cargar los datos del dashboard'
            }), 200
    
    except Exception as e:
        print(f"Error in get_salidas_dashboard route: {e}")
        import traceback
        traceback.print_exc()
        # Return empty but valid dashboard structure
        return jsonify({
            'success': True,  # Changed to success to not break frontend
            'data': {
                'metrics': {
                    'salidas_hoy': 0,
                    'total_salidas': 0,
                    'proyectos_activos': 0,
                    'total_materiales_diferentes': 0
                },
                'salidas_recientes': []
            },
            'warning': 'Error cargando datos del dashboard'
        }), 200

@salidas_bp.route('/export/csv', methods=['GET'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def export_salidas_csv():
    """Export output movements to CSV"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'id_proyecto': request.args.get('id_proyecto', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = salidas_service.export_salidas(filters if filters else None)
        
        if not result['success']:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
        
        # Create in-memory file
        output = io.StringIO()
        output.write(result['csv_data'])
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
    
    except Exception as e:
        print(f"Error in export_salidas_csv route: {e}")
        return jsonify({'success': False, 'error': 'Error exportando datos'}), 500

# Catalog endpoints to get supporting data
@salidas_bp.route('/catalog', methods=['GET'])
@login_required
def get_salidas_catalog():
    """Get catalog data needed for salidas forms"""
    try:
        # Import necessary services
        from backend.domains.projects.service import ProjectsService
        from backend.domains.inventory.service import InventoryService
        
        projects_service = ProjectsService()
        inventory_service = InventoryService()
        
        # Get projects
        projects_result = projects_service.get_all_projects()
        projects = projects_result.get('projects', []) if projects_result.get('success') else []
        
        # Get warehouses (almacenes) - using direct query since method doesn't exist
        from backend.shared.database import db
        
        try:
            almacenes_query = "SELECT id_almacen, nombre, ubicacion FROM Almacenes ORDER BY nombre"
            almacenes = db.fetch_all(almacenes_query) or []
        except Exception as e:
            print(f"Error fetching almacenes: {e}")
            almacenes = []
        
        return jsonify({
            'success': True,
            'data': {
                'proyectos': projects,
                'almacenes': almacenes
            }
        }), 200
    
    except Exception as e:
        print(f"Error in get_salidas_catalog route: {e}")
        return jsonify({
            'success': True,  # Don't fail the whole request
            'data': {
                'proyectos': [],
                'almacenes': []
            },
            'warning': 'Error cargando algunos datos del catálogo'
        }), 200
