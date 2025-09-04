from flask import Blueprint, request, jsonify
from backend.domains.reports.service import ReportsService
from backend.shared.auth import login_required, role_required

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')
reports_service = ReportsService()

@reports_bp.route('/inventory-summary', methods=['GET'])
@login_required
def get_inventory_summary():
    """Get current inventory summary report"""
    try:
        result = reports_service.get_inventory_summary_report()
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 500
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/movements', methods=['GET'])
@login_required
def get_movements_report():
    """Get materials movements report"""
    try:
        filters = {
            'start_date': request.args.get('start_date'),
            'end_date': request.args.get('end_date'),
            'material_id': request.args.get('material_id'),
            'movement_type': request.args.get('movement_type')
        }
        
        # Remove None values
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = reports_service.get_movements_report(filters)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/project-materials', methods=['GET'])
@login_required
def get_project_materials_report():
    """Get materials assigned to projects report"""
    try:
        project_id = request.args.get('project_id', type=int)
        result = reports_service.get_project_materials_report(project_id)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 500
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/low-stock', methods=['GET'])
@login_required
def get_low_stock_report():
    """Get low stock materials report"""
    try:
        result = reports_service.get_low_stock_report()
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 500
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/monthly-summary', methods=['GET'])
@login_required
def get_monthly_summary():
    """Get monthly movements summary report"""
    try:
        year = request.args.get('year', type=int)
        month = request.args.get('month', type=int)
        
        result = reports_service.get_monthly_summary_report(year, month)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/supplier-performance', methods=['GET'])
@login_required
def get_supplier_performance():
    """Get supplier performance report"""
    try:
        filters = {
            'start_date': request.args.get('start_date'),
            'end_date': request.args.get('end_date')
        }
        
        # Remove None values
        filters = {k: v for k, v in filters.items() if v is not None}
        
        result = reports_service.get_supplier_performance_report(filters)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/export/<report_type>', methods=['POST'])
@login_required
@role_required(['Administrador', 'Jefe de Almacén', 'Encargado de Proyecto'])
def export_report(report_type):
    """Export report data to JSON format"""
    try:
        data = request.get_json() or {}
        filters = data.get('filters', {})
        
        result = reports_service.export_report_to_json(report_type, filters)
        
        if result['success']:
            return jsonify(result['export_data']), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 400
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500

@reports_bp.route('/dashboard', methods=['GET'])
@login_required
def get_dashboard_data():
    """Get dashboard summary data"""
    try:
        result = reports_service.get_dashboard_summary()
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({'success': False, 'message': result['message']}), 500
    
    except Exception as e:
        return jsonify({'success': False, 'message': 'Internal server error'}), 500
