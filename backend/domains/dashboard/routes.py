from flask import Blueprint, jsonify, request
from .service import DashboardService
from shared.auth import login_required

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

@dashboard_bp.route('/', methods=['GET'])
@login_required
def get_dashboard():
    """Get dashboard data including low stock, last movements, last entries, and inventory summary"""
    try:
        dashboard_service = DashboardService()
        data = dashboard_service.get_dashboard_data()
        return jsonify({
            'success': True,
            'data': data
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500