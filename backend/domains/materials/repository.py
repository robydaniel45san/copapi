from backend.config.database import db

class MaterialsRepository:
    """Materials repository layer - aligned with Spanish database schema"""
    
    def get_all_materials(self, active_only=True):
        """Get all materials from the Materiales table"""
        query = """
        SELECT id_material, codigo, nombre_material, descripcion
        FROM Materiales
        ORDER BY nombre_material
        """
        return db.execute_query(query)
    
    def get_material_by_id(self, material_id):
        """Get a single material by its ID"""
        query = """
        SELECT id_material, codigo, nombre_material, descripcion
        FROM Materiales 
        WHERE id_material = %s
        """
        result = db.execute_query(query, (material_id,))
        return result[0] if result else None
    
    def get_material_by_code(self, code):
        """Get a single material by its code"""
        query = """
        SELECT id_material, codigo, nombre_material
        FROM Materiales 
        WHERE codigo = %s
        """
        result = db.execute_query(query, (code,))
        return result[0] if result else None
    
    def create_material(self, material_data):
        """Create a new material"""
        query = """
        INSERT INTO Materiales (codigo, nombre_material, descripcion)
        VALUES (%s, %s, %s)
        """
        params = (
            material_data['codigo'],
            material_data['nombre_material'],
            material_data.get('descripcion', '')
        )
        return db.execute_query(query, params, commit=True)
    
    def update_material(self, material_id, material_data):
        """Update an existing material"""
        query = """
        UPDATE Materiales SET
            codigo = %s,
            nombre_material = %s,
            descripcion = %s
        WHERE id_material = %s
        """
        params = (
            material_data.get('codigo'),
            material_data.get('nombre_material'),
            material_data.get('descripcion'),
            material_id
        )
        return db.execute_query(query, params, commit=True)
    
    def delete_material(self, material_id):
        """Delete a material (hard delete since no status field in schema)"""
        # First check if material has inventory movements
        check_query = "SELECT COUNT(*) as count FROM Inventario WHERE id_material = %s"
        result = db.execute_query(check_query, (material_id,))
        if result and result[0]['count'] > 0:
            return False  # Cannot delete material with inventory
        
        # Check if material has movement details
        check_query2 = "SELECT COUNT(*) as count FROM Detallemovimiento WHERE id_material = %s"
        result2 = db.execute_query(check_query2, (material_id,))
        if result2 and result2[0]['count'] > 0:
            return False  # Cannot delete material with movements
        
        query = "DELETE FROM Materiales WHERE id_material = %s"
        return db.execute_query(query, (material_id,), commit=True)
    
    def code_exists(self, code, exclude_id=None):
        """Check if a material code already exists"""
        query = "SELECT COUNT(*) as count FROM Materiales WHERE codigo = %s"
        params = [code]
        
        if exclude_id:
            query += " AND id_material != %s"
            params.append(exclude_id)
        
        result = db.execute_query(query, params)
        return result[0]['count'] > 0 if result else False
    
    def get_materials_with_stock(self):
        """Get materials with current stock information"""
        query = """
        SELECT m.id_material, m.codigo, m.nombre_material, m.descripcion,
               COALESCE(SUM(i.stock), 0) as stock_actual
        FROM Materiales m
        LEFT JOIN Inventario i ON m.id_material = i.id_material
        GROUP BY m.id_material, m.codigo, m.nombre_material, m.descripcion
        ORDER BY m.nombre_material
        """
        return db.execute_query(query)
    
    def get_low_stock_materials(self, minimum_threshold=10):
        """Get materials with low stock"""
        query = """
        SELECT m.id_material, m.codigo, m.nombre_material, m.descripcion,
               COALESCE(SUM(i.stock), 0) as stock_actual
        FROM Materiales m
        LEFT JOIN Inventario i ON m.id_material = i.id_material
        GROUP BY m.id_material, m.codigo, m.nombre_material, m.descripcion
        HAVING stock_actual <= %s
        ORDER BY stock_actual ASC
        """
        return db.execute_query(query, (minimum_threshold,))