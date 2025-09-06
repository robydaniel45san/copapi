from flask import Blueprint, request, jsonify, send_file
from backend.domains.ingresos.service import IngresosService
from backend.shared.auth import login_required, role_required, AuthService
import csv
import io
from datetime import datetime

ingresos_bp = Blueprint('ingresos', __name__, url_prefix='/api/ingresos')
ingresos_service = IngresosService()

@ingresos_bp.route('', methods=['GET'], strict_slashes=False)
@ingresos_bp.route('/', methods=['GET'])
@login_required
def get_ingresos():
    """Get all income movements with optional filters"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'id_proveedor': request.args.get('id_proveedor', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = ingresos_service.get_all_ingresos(filters if filters else None)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['ingresos'],
                'total_registros': result['total_registros']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in get_ingresos route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/<int:ingreso_id>', methods=['GET'])
@login_required
def get_ingreso(ingreso_id):
    """Get specific income movement by ID"""
    try:
        result = ingresos_service.get_ingreso_by_id(ingreso_id)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['ingreso']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 404 if result['message'] == 'Ingreso no encontrado' else 400
    
    except Exception as e:
        print(f"Error in get_ingreso route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def create_ingreso():
    """Create new income movement"""
    try:
        data = request.get_json()
        print(f"DEBUG - Create ingreso request data: {data}")
        
        if not data:
            print("DEBUG - No data provided in request")
            return jsonify({'success': False, 'error': 'No se proporcionaron datos'}), 400
        
        # Get current user ID
        current_user = getattr(request, 'current_user', None)
        user_id = current_user.get('user_id') if current_user else None
        
        if not user_id:
            return jsonify({'success': False, 'error': 'Usuario no identificado'}), 401
        
        result = ingresos_service.create_ingreso(data, user_id)
        print(f"DEBUG - Service result: {result}")
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': result['message'],
                'ingreso_id': result.get('ingreso_id')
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
        print(f"DEBUG - Exception in create_ingreso route: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/summary', methods=['GET'])
@login_required
def get_ingresos_summary():
    """Get income summary statistics"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin')
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = ingresos_service.get_ingresos_summary(filters if filters else None)
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['resumen']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in get_ingresos_summary route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/dashboard', methods=['GET'])
@login_required
def get_ingresos_dashboard():
    """Get dashboard data for ingresos"""
    try:
        result = ingresos_service.get_dashboard_data()
        
        if result['success']:
            return jsonify({
                'success': True,
                'data': result['dashboard']
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
    
    except Exception as e:
        print(f"Error in get_ingresos_dashboard route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/export/csv', methods=['GET'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén'])
def export_ingresos_csv():
    """Export income movements to CSV"""
    try:
        # Get query parameters for filtering
        filters = {
            'fecha_inicio': request.args.get('fecha_inicio'),
            'fecha_fin': request.args.get('fecha_fin'),
            'id_proveedor': request.args.get('id_proveedor', type=int)
        }
        
        # Remove None values from filters
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = ingresos_service.export_ingresos_to_csv(filters if filters else None)
        
        if not result['success']:
            return jsonify({
                'success': False,
                'error': result['message']
            }), 400
        
        # Create CSV file in memory
        output = io.StringIO()
        writer = csv.writer(output)
        
        for row in result['csv_data']:
            writer.writerow(row)
        
        # Convert to bytes
        csv_content = output.getvalue().encode('utf-8')
        csv_buffer = io.BytesIO(csv_content)
        
        return send_file(
            csv_buffer,
            mimetype='text/csv',
            as_attachment=True,
            download_name=result['filename']
        )
    
    except Exception as e:
        print(f"Error in export_ingresos_csv route: {e}")
        return jsonify({'success': False, 'error': 'Error al exportar datos'}), 500

@ingresos_bp.route('/recent', methods=['GET'])
@login_required
def get_recent_ingresos():
    """Get recent income movements for dashboard widgets"""
    try:
        limit = request.args.get('limit', 5, type=int)
        
        # Use repository directly for simple queries like this
        from backend.domains.ingresos.repository import IngresosRepository
        repo = IngresosRepository()
        
        recent_ingresos = repo.get_recent_ingresos(limit)
        
        return jsonify({
            'success': True,
            'data': recent_ingresos
        }), 200
    
    except Exception as e:
        print(f"Error in get_recent_ingresos route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

# Additional helper endpoints for form data

@ingresos_bp.route('/catalogs/proveedores', methods=['GET'])
@login_required
def get_proveedores():
    """Get list of suppliers for ingreso forms"""
    try:
        from backend.shared.database import db
        
        query = "SELECT id_proveedor, nombre_proveedor FROM Proveedores ORDER BY nombre_proveedor"
        proveedores = db.fetch_all(query)
        
        return jsonify({
            'success': True,
            'data': proveedores
        }), 200
    
    except Exception as e:
        print(f"Error in get_proveedores route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/catalogs/almacenes', methods=['GET'])
@login_required  
def get_almacenes():
    """Get list of warehouses for ingreso forms"""
    try:
        from backend.shared.database import db
        
        query = "SELECT id_almacen, nombre, ubicacion FROM Almacenes ORDER BY nombre"
        almacenes = db.fetch_all(query)
        
        return jsonify({
            'success': True,
            'data': almacenes
        }), 200
    
    except Exception as e:
        print(f"Error in get_almacenes route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

@ingresos_bp.route('/catalogs/materiales', methods=['GET'])
@login_required
def get_materiales():
    """Get list of materials for ingreso forms"""
    try:
        from backend.shared.database import db
        
        query = """
        SELECT id_material, codigo, nombre_material, descripcion 
        FROM Materiales 
        ORDER BY nombre_material
        """
        materiales = db.fetch_all(query)
        
        return jsonify({
            'success': True,
            'data': materiales
        }), 200
    
    except Exception as e:
        print(f"Error in get_materiales route: {e}")
        return jsonify({'success': False, 'error': 'Error interno del servidor'}), 500

# Health check endpoint for the ingresos module
@ingresos_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint for ingresos module"""
    return jsonify({
        'status': 'healthy',
        'module': 'ingresos',
        'timestamp': datetime.now().isoformat()
    }), 200
