from backend.domains.reports.repository import ReportsRepository
from backend.shared.validators import Validators
from datetime import datetime, timedelta
import json

class ReportsService:
    """Reports domain service layer"""
    
    def __init__(self):
        self.repository = ReportsRepository()
    
    def get_inventory_summary_report(self):
        """Get current inventory summary report"""
        try:
            inventory_data = self.repository.get_inventory_report()
            
            # Calculate totals and statistics
            total_materials = len(inventory_data) if inventory_data else 0
            
            summary = {
                'total_materials': total_materials,
                'materials': inventory_data or []
            }
            
            return {'success': True, 'report': summary}
        
        except Exception as e:
            print(f"Error in get_inventory_summary_report: {e}")
            return {'success': False, 'message': f'Error generating inventory summary: {str(e)}'}
    
    def get_movements_report(self, filters=None):
        """Get materials movements report"""
        try:
            if not filters:
                filters = {}
            
            # Validate date filters
            start_date = filters.get('start_date')
            end_date = filters.get('end_date')
            
            if start_date and not Validators.validate_date(start_date):
                return {'success': False, 'message': 'Invalid start date format (YYYY-MM-DD)'}
            
            if end_date and not Validators.validate_date(end_date):
                return {'success': False, 'message': 'Invalid end date format (YYYY-MM-DD)'}
            
            # Get movements data
            movements_data = self.repository.get_movements_report(
                start_date=start_date,
                end_date=end_date,
                material_id=filters.get('material_id'),
                movement_type=filters.get('movement_type')
            )
            
            # Calculate summary statistics
            total_movements = len(movements_data)
            ingress_movements = [m for m in movements_data if m['tipo_movimiento'] == 'Ingreso por Compra']
            egress_movements = [m for m in movements_data if m['tipo_movimiento'] == 'Salida a Proyecto']
            
            total_ingress_quantity = sum(m['cantidad'] for m in ingress_movements)
            total_egress_quantity = sum(m['cantidad'] for m in egress_movements)
            
            summary = {
                'total_movements': total_movements,
                'ingress_count': len(ingress_movements),
                'egress_count': len(egress_movements),
                'total_ingress_quantity': round(total_ingress_quantity, 2),
                'total_egress_quantity': round(total_egress_quantity, 2),
                'net_quantity': round(total_ingress_quantity - total_egress_quantity, 2),
                'movements': movements_data
            }
            
            return {'success': True, 'report': summary}
        
        except Exception as e:
            return {'success': False, 'message': f'Error generating movements report: {str(e)}'}
    
    def get_project_materials_report(self, project_id=None):
        """Get materials assigned to projects report"""
        try:
            project_data = self.repository.get_project_materials_report(project_id)
            
            # Group by project
            projects_summary = {}
            for item in project_data:
                project_id = item['project_id']
                if project_id not in projects_summary:
                    projects_summary[project_id] = {
                        'project_name': item['project_name'],
                        'location': item['location'],
                        'materials_count': 0,
                        'total_cost': 0,
                        'deliveries_count': 0,
                        'materials': []
                    }
                
                projects_summary[project_id]['materials_count'] += 1
                projects_summary[project_id]['total_cost'] += item['total_cost']
                projects_summary[project_id]['deliveries_count'] += item['deliveries_count']
                projects_summary[project_id]['materials'].append({
                    'material_name': item['material_name'],
                    'unit': item['unit'],
                    'total_assigned': item['total_assigned'],
                    'total_cost': item['total_cost'],
                    'deliveries_count': item['deliveries_count'],
                    'first_delivery': item['first_delivery'],
                    'last_delivery': item['last_delivery']
                })
            
            # Convert to list and calculate totals
            projects_list = list(projects_summary.values())
            total_projects = len(projects_list)
            total_value = sum(p['total_cost'] for p in projects_list)
            
            summary = {
                'total_projects': total_projects,
                'total_materials_value': round(total_value, 2),
                'projects': projects_list
            }
            
            return {'success': True, 'report': summary}
        
        except Exception as e:
            return {'success': False, 'message': f'Error generating project materials report: {str(e)}'}
    
    def get_low_stock_report(self, threshold=10):
        """Get low stock materials report based on a threshold"""
        try:
            all_materials_stock = self.repository.get_low_stock_report() # This now returns all materials with stock
            low_stock_materials = [
                material for material in all_materials_stock
                if material.get('stock_actual', 0) <= threshold
            ]
            return {'success': True, 'report': {'materials': low_stock_materials or [], 'low_stock_count': len(low_stock_materials)}}
        
        except Exception as e:
            print(f"Error in get_low_stock_report: {e}")
            return {'success': False, 'message': f'Error generating low stock report: {str(e)}'}
    
    def get_monthly_summary_report(self, year=None, month=None):
        """Get monthly movements summary report"""
        try:
            # Use current month/year if not provided
            from datetime import datetime
            current_date = datetime.now()
            year = year or current_date.year
            month = month or current_date.month
            
            monthly_data = self.repository.get_monthly_summary(year, month)
            
            # Calculate summary statistics
            total_movements = sum(item.get('total_movimientos', 0) for item in monthly_data) if monthly_data else 0
            total_ingresos = sum(item.get('total_ingresos', 0) for item in monthly_data) if monthly_data else 0
            total_egresos = sum(item.get('total_egresos', 0) for item in monthly_data) if monthly_data else 0
            net_movement = total_ingresos - total_egresos
            
            summary = {
                'period': f'{year}-{month:02d}',
                'total_movements': total_movements,
                'total_inbound_quantity': total_ingresos,
                'total_outbound_quantity': total_egresos,
                'net_movement': net_movement,
                'daily_breakdown': monthly_data or []
            }
            
            return {'success': True, 'report': summary}
        
        except Exception as e:
            return {'success': False, 'message': f'Error generating monthly summary: {str(e)}'}
    
    def get_supplier_performance_report(self, filters=None):
        """Get supplier performance report"""
        try:
            if not filters:
                filters = {}
            
            # Get supplier performance data
            supplier_data = self.repository.get_supplier_performance()
            
            # Calculate summary statistics
            total_suppliers = len(supplier_data) if supplier_data else 0
            
            summary = {
                'total_suppliers': total_suppliers,
                'suppliers': supplier_data or []
            }
            
            return {'success': True, 'report': summary}
        
        except Exception as e:
            print(f"Error in get_supplier_performance_report: {e}")
            return {'success': False, 'message': f'Error generating supplier performance report: {str(e)}'}

    def get_dashboard_summary(self):
        """Get combined dashboard summary data"""
        try:
            # Get inventory summary with fallback
            inventory_result = self.get_inventory_summary_report()
            inventory_summary = inventory_result.get('report', {}) if inventory_result.get('success') else {}
            
            # Get low stock alert with fallback
            low_stock_result = self.get_low_stock_report()
            low_stock_alert = low_stock_result.get('report', {}) if low_stock_result.get('success') else {}
            
            # Get monthly summary with fallback
            current_date = datetime.now()
            monthly_result = self.get_monthly_summary_report(current_date.year, current_date.month)
            monthly_summary = monthly_result.get('report', {}) if monthly_result.get('success') else {}
            
            # Safe data extraction with defaults
            total_materials = inventory_summary.get('total_materials', 0)
            low_stock_count = len(low_stock_alert.get('materials', []))
            
            return {
                'success': True,
                'report': {
                    'inventory_summary': {
                        'total_materials': total_materials,
                        'materials': inventory_summary.get('materials', [])
                    },
                    'low_stock_alert': {
                        'count': low_stock_count,
                        'materials': low_stock_alert.get('materials', [])
                    },
                    'monthly_summary': monthly_summary,
                    'active_projects_count': 0,  # Placeholder
                    'today_movements_count': 0,  # Placeholder
                    'last_updated': datetime.now().isoformat()
                }
            }
        except Exception as e:
            print(f"Error in get_dashboard_summary: {e}")
            # Return a basic dashboard even if there are errors
            return {
                'success': True,
                'report': {
                    'inventory_summary': {
                        'total_materials': 0,
                        'materials': []
                    },
                    'low_stock_alert': {
                        'count': 0,
                        'materials': []
                    },
                    'monthly_summary': {},
                    'active_projects_count': 0,
                    'today_movements_count': 0,
                    'last_updated': datetime.now().isoformat(),
                    'error': f'Some data could not be loaded: {str(e)}'
                }
            }
    
    def export_report_to_json(self, report_type, filters=None):
        """Export report data to JSON format"""
        try:
            report_methods = {
                'inventory_summary': self.get_inventory_summary_report,
                'movements': self.get_movements_report,
                'project_materials': self.get_project_materials_report,
                'low_stock': self.get_low_stock_report,
                'monthly_summary': self.get_monthly_summary_report,
                'supplier_performance': self.get_supplier_performance_report
            }
            
            if report_type not in report_methods:
                return {'success': False, 'message': 'Invalid report type'}
            
            # Generate report
            if report_type == 'dashboard': # Handle dashboard specifically
                result = self.get_dashboard_summary()
            elif report_type in ['movements', 'supplier_performance']:
                result = report_methods[report_type](filters)
            elif report_type == 'project_materials':
                project_id = filters.get('project_id') if filters else None
                result = report_methods[report_type](project_id)
            elif report_type == 'monthly_summary':
                year = filters.get('year') if filters else None
                month = filters.get('month') if filters else None
                result = report_methods[report_type](year, month)
            else:
                result = report_methods[report_type]()
            
            if result['success']:
                # Add metadata
                export_data = {
                    'report_type': report_type,
                    'generated_at': datetime.now().isoformat(),
                    'filters': filters or {},
                    'data': result['report']
                }
                
                return {'success': True, 'export_data': export_data}
            else:
                return result
        
        except Exception as e:
            return {'success': False, 'message': f'Error exporting report: {str(e)}'}
