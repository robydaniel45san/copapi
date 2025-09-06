from backend.domains.materials.repository import MaterialsRepository
from backend.shared.validators import Validators

class MaterialsService:
    """Materials domain service layer"""
    
    def __init__(self):
        self.repository = MaterialsRepository()
    
    def get_all_materials(self, include_inactive=False):
        """Get all materials"""
        materials = self.repository.get_all_materials(not include_inactive)
        return {'success': True, 'materials': materials}
    
    def get_material_by_id(self, material_id):
        """Get material by ID"""
        material = self.repository.get_material_by_id(material_id)
        if not material:
            return {'success': False, 'message': 'Material not found'}
        
        return {'success': True, 'material': material}
    
    def create_material(self, material_data):
        """Create new material"""
        print(f"DEBUG - Received material data: {material_data}")
        
        # Validate required fields
        required_fields = ['codigo', 'nombre_material']
        errors = Validators.validate_required_fields(material_data, required_fields)
        
        # Validate code format
        if 'codigo' in material_data and not Validators.validate_code_format(material_data['codigo']):
            errors.append('Code must be alphanumeric and max 20 characters')
        
        if errors:
            print(f"DEBUG - Validation errors: {errors}")
            return {'success': False, 'errors': errors}
        
        # Check if code exists
        if self.repository.code_exists(material_data['codigo'].upper()):
            return {'success': False, 'message': 'Material code already exists'}
        
        # Normalize code to uppercase
        material_data['codigo'] = material_data['codigo'].upper()
        
        # Create material
        result = self.repository.create_material(material_data)
        if result:
            return {'success': True, 'message': 'Material created successfully'}
        else:
            return {'success': False, 'message': 'Failed to create material'}
    
    def update_material(self, material_id, material_data):
        """Update material"""
        # Check if material exists
        existing_material = self.repository.get_material_by_id(material_id)
        if not existing_material:
            return {'success': False, 'message': 'Material not found'}
        
        # Validate code format if provided
        if 'codigo' in material_data and not Validators.validate_code_format(material_data['codigo']):
            return {'success': False, 'message': 'Code must be alphanumeric and max 20 characters'}
        
        # Check if code exists (excluding current material)
        if 'codigo' in material_data:
            material_data['codigo'] = material_data['codigo'].upper()
            if self.repository.code_exists(material_data['codigo'], material_id):
                return {'success': False, 'message': 'Material code already exists'}
        
        # Update material
        result = self.repository.update_material(material_id, material_data)
        if result:
            return {'success': True, 'message': 'Material updated successfully'}
        else:
            return {'success': False, 'message': 'Failed to update material'}
    
    def delete_material(self, material_id):
        """Delete material (soft delete)"""
        # Check if material exists
        existing_material = self.repository.get_material_by_id(material_id)
        if not existing_material:
            return {'success': False, 'message': 'Material not found'}
        
        # TODO: Check if material has movements before deleting
        
        result = self.repository.delete_material(material_id)
        if result:
            return {'success': True, 'message': 'Material deleted successfully'}
        else:
            return {'success': False, 'message': 'Failed to delete material'}
    
    def get_materials_with_stock(self):
        """Get materials with current stock information"""
        materials = self.repository.get_materials_with_stock()
        return {'success': True, 'materials': materials}
    
    def get_low_stock_materials(self):
        """Get materials with low stock"""
        materials = self.repository.get_low_stock_materials()
        return {'success': True, 'materials': materials}
