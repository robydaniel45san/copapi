from backend.config.database import db
from datetime import datetime

class InventoryRepository:
    """Inventory repository layer - aligned with Spanish database schema"""
    
    def get_stock(self):
        """Get current stock for all materials from Inventario table"""
        query = """
        SELECT 
            i.id_material,
            i.stock as stock_actual,
            i.ultima_actualizacion,
            m.codigo as material_codigo,
            m.nombre_material,
            a.nombre as nombre_almacen,
            a.id_almacen
        FROM Inventario i
        JOIN Materiales m ON i.id_material = m.id_material
        JOIN Almacenes a ON i.id_almacen = a.id_almacen
        ORDER BY a.nombre, m.nombre_material
        """
        return db.execute_query(query)
        
    def get_stock_by_material(self, material_id, almacen_id=1):
        """Get stock for a specific material in a warehouse"""
        query = """
        SELECT 
            i.stock as stock_actual,
            i.ultima_actualizacion
        FROM Inventario i
        WHERE i.id_material = %s AND i.id_almacen = %s
        """
        result = db.execute_query(query, (material_id, almacen_id))
        return result[0] if result else None

    def create_ingress(self, ingress_data):
        """Create a new ingress movement"""
        try:
            # 1. Create movement record
            movement_query = """
            INSERT INTO Movimientos (tipo_movimiento, fecha_movimiento, id_almacen)
            VALUES (%s, %s, %s)
            """
            movement_params = (
                'entrada',
                ingress_data.get('fecha_movimiento', datetime.now().date()),
                ingress_data.get('id_almacen', 1)
            )
            
            # Execute and get the movement ID
            db.execute_query(movement_query, movement_params, commit=True)
            
            # Get the last inserted movement ID
            movement_id_query = "SELECT LAST_INSERT_ID() as id"
            movement_result = db.execute_query(movement_id_query)
            movement_id = movement_result[0]['id']
            
            # 2. Create movement detail
            detail_query = """
            INSERT INTO Detallemovimiento (id_movimiento, id_material, cantidad)
            VALUES (%s, %s, %s)
            """
            detail_params = (
                movement_id,
                ingress_data['id_material'],
                ingress_data['cantidad']
            )
            db.execute_query(detail_query, detail_params, commit=True)
            
            # 3. Update inventory stock
            self._update_inventory_stock(
                ingress_data['id_material'],
                ingress_data.get('id_almacen', 1),
                ingress_data['cantidad'],
                'entrada'
            )
            
            return True
            
        except Exception as e:
            print(f"Error creating ingress: {e}")
            return False

    def create_egress(self, egress_data):
        """Create a new egress movement"""
        try:
            # 1. Check if there's enough stock
            current_stock = self.get_stock_by_material(
                egress_data['id_material'], 
                egress_data.get('id_almacen', 1)
            )
            
            if not current_stock or current_stock['stock_actual'] < egress_data['cantidad']:
                return False  # Not enough stock
            
            # 2. Create movement record
            movement_query = """
            INSERT INTO Movimientos (tipo_movimiento, fecha_movimiento, id_almacen)
            VALUES (%s, %s, %s)
            """
            movement_params = (
                'salida',
                egress_data.get('fecha_movimiento', datetime.now().date()),
                egress_data.get('id_almacen', 1)
            )
            
            db.execute_query(movement_query, movement_params, commit=True)
            
            # Get the last inserted movement ID
            movement_id_query = "SELECT LAST_INSERT_ID() as id"
            movement_result = db.execute_query(movement_id_query)
            movement_id = movement_result[0]['id']
            
            # 3. Create movement detail
            detail_query = """
            INSERT INTO Detallemovimiento (id_movimiento, id_material, cantidad)
            VALUES (%s, %s, %s)
            """
            detail_params = (
                movement_id,
                egress_data['id_material'],
                egress_data['cantidad']
            )
            db.execute_query(detail_query, detail_params, commit=True)
            
            # 4. Update inventory stock
            self._update_inventory_stock(
                egress_data['id_material'],
                egress_data.get('id_almacen', 1),
                egress_data['cantidad'],
                'salida'
            )
            
            return True
            
        except Exception as e:
            print(f"Error creating egress: {e}")
            return False

    def _update_inventory_stock(self, material_id, almacen_id, cantidad, tipo_movimiento):
        """Update inventory stock after a movement"""
        # Check if inventory record exists
        check_query = """
        SELECT stock FROM Inventario 
        WHERE id_material = %s AND id_almacen = %s
        """
        result = db.execute_query(check_query, (material_id, almacen_id))
        
        if result:
            # Update existing record
            current_stock = result[0]['stock']
            if tipo_movimiento == 'entrada':
                new_stock = current_stock + cantidad
            else:  # salida
                new_stock = current_stock - cantidad
            
            update_query = """
            UPDATE Inventario 
            SET stock = %s, ultima_actualizacion = %s
            WHERE id_material = %s AND id_almacen = %s
            """
            db.execute_query(update_query, (new_stock, datetime.now(), material_id, almacen_id), commit=True)
        else:
            # Create new inventory record (only for ingress)
            if tipo_movimiento == 'entrada':
                insert_query = """
                INSERT INTO Inventario (id_almacen, id_material, stock, ultima_actualizacion)
                VALUES (%s, %s, %s, %s)
                """
                db.execute_query(insert_query, (almacen_id, material_id, cantidad, datetime.now()), commit=True)

    def get_ingress_history(self, limit=100):
        """Get ingress movement history"""
        query = """
        SELECT 
            m.fecha_movimiento,
            mat.nombre_material,
            dm.cantidad,
            a.nombre as nombre_almacen
        FROM Movimientos m
        JOIN Detallemovimiento dm ON m.id_movimiento = dm.id_movimiento
        JOIN Materiales mat ON dm.id_material = mat.id_material
        JOIN Almacenes a ON m.id_almacen = a.id_almacen
        WHERE m.tipo_movimiento = 'entrada'
        ORDER BY m.fecha_movimiento DESC
        LIMIT %s
        """
        return db.execute_query(query, (limit,))

    def get_egress_history(self, limit=100):
        """Get egress movement history"""
        query = """
        SELECT
            m.fecha_movimiento,
            mat.nombre_material,
            dm.cantidad,
            a.nombre as nombre_almacen
        FROM Movimientos m
        JOIN Detallemovimiento dm ON m.id_movimiento = dm.id_movimiento
        JOIN Materiales mat ON dm.id_material = mat.id_material
        JOIN Almacenes a ON m.id_almacen = a.id_almacen
        WHERE m.tipo_movimiento = 'salida'
        ORDER BY m.fecha_movimiento DESC
        LIMIT %s
        """
        return db.execute_query(query, (limit,))
    
    def get_all_almacenes(self):
        """Get all warehouses"""
        query = "SELECT id_almacen, nombre as nombre_almacen FROM Almacenes ORDER BY nombre_almacen"
        return db.execute_query(query)
    
    def create_almacen(self, nombre_almacen):
        """Create a new warehouse"""
        query = "INSERT INTO Almacenes (nombre) VALUES (%s)"
        return db.execute_query(query, (nombre_almacen,), commit=True)