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
