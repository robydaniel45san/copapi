from backend.domains.inventory.repository import InventoryRepository
from backend.domains.materials.repository import MaterialsRepository
from backend.shared.validators import Validators
from datetime import datetime

class InventoryService:
    """Inventory domain service layer"""
    
    def __init__(self):
        self.repository = InventoryRepository()
        self.materials_repository = MaterialsRepository()
    
    def create_material_ingress(self, ingress_data, user_id):
        """Create material ingress"""
        # Validate required fields
        required_fields = ['material_id', 'supplier_id', 'quantity', 'unit_cost', 'ingress_date']
        errors = Validators.validate_required_fields(ingress_data, required_fields)
        
        # Validate positive numbers
        if 'quantity' in ingress_data and not Validators.validate_positive_number(ingress_data['quantity']):
            errors.append('Quantity must be a positive number')
        
        if 'unit_cost' in ingress_data and not Validators.validate_positive_number(ingress_data['unit_cost']):
            errors.append('Unit cost must be a positive number')
        
        # Validate date
        if 'ingress_date' in ingress_data and not Validators.validate_date(ingress_data['ingress_date']):
            errors.append('Invalid ingress date format (YYYY-MM-DD)')
        
        if errors:
            return {'success': False, 'errors': errors}
        
        # Verify material exists
        material = self.materials_repository.get_material_by_id(ingress_data['material_id'])
        if not material:
            return {'success': False, 'message': 'Material not found'}
        
        # Generate ingress number
        ingress_number = self.repository.generate_ingress_number()
        
        # Calculate total cost
        total_cost = float(ingress_data['quantity']) * float(ingress_data['unit_cost'])
        
        # Prepare ingress data
        ingress_record = {
            'ingress_number': ingress_number,
            'material_id': ingress_data['material_id'],
            'supplier_id': ingress_data['supplier_id'],
            'quantity': ingress_data['quantity'],
            'unit_cost': ingress_data['unit_cost'],
            'total_cost': total_cost,
            'ingress_date': ingress_data['ingress_date'],
            'invoice_number': ingress_data.get('invoice_number'),
            'notes': ingress_data.get('notes'),
            'registered_by': user_id
        }
        
        # Create ingress record
        result = self.repository.create_material_ingress(ingress_record)
        if result:
            return {'success': True, 'message': 'Material ingress created successfully', 'ingress_number': ingress_number}
        else:
            return {'success': False, 'message': 'Failed to create material ingress'}
    
    def create_material_egress(self, egress_data, user_id):
        """Create material egress"""
        # Validate required fields
        required_fields = ['material_id', 'project_id', 'driver_id', 'vehicle_id', 
                          'personnel_receiver_id', 'quantity', 'egress_date']
        errors = Validators.validate_required_fields(egress_data, required_fields)
        
        # Validate positive numbers
        if 'quantity' in egress_data and not Validators.validate_positive_number(egress_data['quantity']):
            errors.append('Quantity must be a positive number')
        
        # Validate date
        if 'egress_date' in egress_data and not Validators.validate_date(egress_data['egress_date']):
            errors.append('Invalid egress date format (YYYY-MM-DD)')
        
        if errors:
            return {'success': False, 'errors': errors}
        
        # Verify material exists
        material = self.materials_repository.get_material_by_id(egress_data['material_id'])
        if not material:
            return {'success': False, 'message': 'Material not found'}
        
        # Check stock availability
        current_stock = self.repository.get_current_stock(egress_data['material_id'])
        if current_stock['quantity'] < float(egress_data['quantity']):
            return {'success': False, 'message': f'Insufficient stock. Available: {current_stock["quantity"]}, Requested: {egress_data["quantity"]}'}
        
        # Generate egress number
        egress_number = self.repository.generate_egress_number()
        
        # Use average cost for egress
        unit_cost = current_stock['average_cost']
        total_cost = float(egress_data['quantity']) * float(unit_cost)
        
        # Prepare egress data
        egress_record = {
            'egress_number': egress_number,
            'material_id': egress_data['material_id'],
            'project_id': egress_data['project_id'],
            'driver_id': egress_data['driver_id'],
            'vehicle_id': egress_data['vehicle_id'],
            'personnel_receiver_id': egress_data['personnel_receiver_id'],
            'quantity': egress_data['quantity'],
            'unit_cost': unit_cost,
            'total_cost': total_cost,
            'egress_date': egress_data['egress_date'],
            'notes': egress_data.get('notes'),
            'registered_by': user_id
        }
        
        # Create egress record
        result = self.repository.create_material_egress(egress_record)
        if result:
            return {'success': True, 'message': 'Material egress created successfully', 'egress_number': egress_number}
        else:
            return {'success': False, 'message': 'Failed to create material egress'}
    
    def get_material_ingress_list(self, filters=None):
        """Get material ingress list"""
        ingress_list = self.repository.get_material_ingress_list(filters)
        return {'success': True, 'ingress_list': ingress_list}
    
    def get_material_egress_list(self, filters=None):
        """Get material egress list"""
        egress_list = self.repository.get_material_egress_list(filters)
        return {'success': True, 'egress_list': egress_list}
    
    def get_all_stock(self):
        """Get current stock for all materials"""
        stock_list = self.repository.get_stock()
        if stock_list is None:
            return {'success': False, 'message': 'Failed to retrieve stock data from the database.'}
        return {'success': True, 'stock_list': stock_list}
    
    def get_current_stock(self, material_id, almacen_id=1):
        """Get current stock for a material"""
        stock = self.repository.get_stock_by_material(material_id, almacen_id)
        return {'success': True, 'stock': stock}
    
    def get_dashboard_data(self):
        """Get inventory dashboard metrics"""
        try:
            # Get inventory metrics
            metrics = self.repository.get_inventory_metrics()
            
            # Get low stock alerts
            low_stock_items = self.repository.get_low_stock_materials()
            
            # Get recent movements
            recent_movements = self.repository.get_recent_movements(limit=10)
            
            return {
                'success': True,
                'dashboard': {
                    'metrics': metrics,
                    'low_stock_alerts': low_stock_items,
                    'recent_movements': recent_movements
                }
            }
        except Exception as e:
            print(f"Error getting dashboard data: {e}")
            return {
                'success': True,
                'dashboard': {
                    'metrics': {
                        'total_materials': 0,
                        'total_inventory_value': 0,
                        'low_stock_count': 0,
                        'total_movements_today': 0
                    },
                    'low_stock_alerts': [],
                    'recent_movements': []
                },
                'warning': 'Error cargando algunos datos del dashboard'
            }
    
    def get_low_stock_materials(self, threshold_percentage=0.1):
        """Get materials with low stock"""
        try:
            low_stock_items = self.repository.get_low_stock_materials(threshold_percentage)
            return {'success': True, 'low_stock_items': low_stock_items}
        except Exception as e:
            print(f"Error getting low stock materials: {e}")
            return {'success': False, 'message': 'Error obteniendo materiales con stock bajo'}
    
    def create_inventory_adjustment(self, adjustment_data, user_id):
        """Create inventory adjustment"""
        try:
            # Validate required fields
            required_fields = ['material_id', 'almacen_id', 'adjustment_type', 'quantity', 'reason']
            errors = []
            
            for field in required_fields:
                if not adjustment_data.get(field):
                    errors.append(f'{field} es requerido')
            
            # Validate adjustment type
            valid_types = ['increase', 'decrease', 'set_value']
            if adjustment_data.get('adjustment_type') not in valid_types:
                errors.append('Tipo de ajuste inválido')
            
            # Validate quantity is positive
            try:
                quantity = float(adjustment_data.get('quantity', 0))
                if quantity <= 0 and adjustment_data.get('adjustment_type') != 'set_value':
                    errors.append('La cantidad debe ser positiva')
            except ValueError:
                errors.append('Cantidad debe ser un número válido')
            
            if errors:
                return {'success': False, 'errors': errors}
            
            # Check if material exists in inventory
            current_stock = self.repository.get_stock_by_material(
                adjustment_data['material_id'], 
                adjustment_data['almacen_id']
            )
            
            if not current_stock:
                return {'success': False, 'message': 'Material no encontrado en el inventario'}
            
            # Calculate new stock value
            current_value = current_stock['stock_actual']
            adjustment_type = adjustment_data['adjustment_type']
            
            if adjustment_type == 'increase':
                new_stock = current_value + quantity
            elif adjustment_type == 'decrease':
                new_stock = current_value - quantity
                if new_stock < 0:
                    return {'success': False, 'message': 'El ajuste resultaría en stock negativo'}
            else:  # set_value
                new_stock = quantity
            
            # Create adjustment record
            adjustment_record = {
                'material_id': adjustment_data['material_id'],
                'almacen_id': adjustment_data['almacen_id'],
                'previous_stock': current_value,
                'new_stock': new_stock,
                'adjustment_quantity': quantity,
                'adjustment_type': adjustment_type,
                'reason': adjustment_data['reason'],
                'notes': adjustment_data.get('notes', ''),
                'user_id': user_id
            }
            
            result = self.repository.create_inventory_adjustment(adjustment_record)
            
            if result:
                return {
                    'success': True,
                    'message': 'Ajuste de inventario creado exitosamente',
                    'adjustment_id': result
                }
            else:
                return {'success': False, 'message': 'Error creando ajuste de inventario'}
                
        except Exception as e:
            print(f"Error creating inventory adjustment: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_inventory_movements(self, filters=None):
        """Get inventory movements with filters"""
        try:
            movements = self.repository.get_inventory_movements(filters)
            return {'success': True, 'movements': movements}
        except Exception as e:
            print(f"Error getting inventory movements: {e}")
            return {'success': False, 'message': 'Error obteniendo movimientos de inventario'}
    
    def export_inventory_report(self, report_type='stock', filters=None):
        """Export inventory report"""
        try:
            if report_type == 'stock':
                data = self.repository.get_stock()
                headers = ['Material', 'Código', 'Stock Actual', 'Stock Mínimo', 'Valor Total']
            elif report_type == 'movements':
                data = self.repository.get_inventory_movements(filters)
                headers = ['Fecha', 'Tipo', 'Material', 'Cantidad', 'Almacén']
            elif report_type == 'low_stock':
                data = self.repository.get_low_stock_materials()
                headers = ['Material', 'Código', 'Stock Actual', 'Stock Mínimo', 'Déficit']
            else:
                return {'success': False, 'message': 'Tipo de reporte inválido'}
            
            # Generate CSV content
            csv_content = ','.join(headers) + '\n'
            for row in data:
                csv_content += ','.join([str(row.get(key, '')) for key in row.keys()]) + '\n'
            
            return {
                'success': True,
                'csv_content': csv_content,
                'filename': f'inventario_{report_type}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            }
        except Exception as e:
            print(f"Error exporting inventory report: {e}")
            return {'success': False, 'message': 'Error exportando reporte'}
