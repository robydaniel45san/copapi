from backend.shared.database import db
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
        return db.fetch_all(query)
        
    def get_stock_by_material(self, material_id, almacen_id=1):
        """Get stock for a specific material in a warehouse"""
        query = """
        SELECT 
            i.stock as stock_actual,
            i.ultima_actualizacion
        FROM Inventario i
        WHERE i.id_material = %s AND i.id_almacen = %s
        """
        result = db.fetch_all(query, (material_id, almacen_id))
        return result[0] if result else None

    def create_ingress(self, ingress_data):
        """Create a new ingress movement"""
        try:
            # 1. Create movement record
            movement_query = """
            INSERT INTO Movimientos (tipo_movimiento, fecha, id_usuario_registra, id_almacen_destino, comentario, id_proyecto)
            VALUES (%s, %s, %s, %s, %s, %s)
            """
            movement_params = (
                'Ingreso por Compra',
                ingress_data.get('fecha', datetime.now()),
                ingress_data.get('id_usuario_registra', 1),
                ingress_data.get('id_almacen_destino', 1),
                ingress_data.get('comentario', 'Ingreso manual'),
                None
            )
            
            # Execute and get the movement ID
            db.execute(movement_query, movement_params)
            
            # Get the last inserted movement ID
            movement_id_query = "SELECT LAST_INSERT_ID() as id"
            movement_result = db.fetch_one(movement_id_query)
            movement_id = movement_result[0]['id']
            
            # 2. Create movement detail
            detail_query = """
            INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
            VALUES (%s, %s, %s)
            """
            detail_params = (
                movement_id,
                ingress_data['id_material'],
                ingress_data['cantidad']
            )
            db.execute(detail_query, detail_params)
            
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
            INSERT INTO Movimientos (tipo_movimiento, fecha, id_usuario_registra, id_almacen_origen, comentario, id_proyecto)
            VALUES (%s, %s, %s, %s, %s, %s)
            """
            movement_params = (
                'Salida a Proyecto',
                egress_data.get('fecha', datetime.now()),
                egress_data.get('id_usuario_registra', 1),
                egress_data.get('id_almacen_origen', 1),
                egress_data.get('comentario', 'Salida manual'),
                egress_data.get('id_proyecto')
            )
            
            db.execute(movement_query, movement_params)
            
            # Get the last inserted movement ID
            movement_id_query = "SELECT LAST_INSERT_ID() as id"
            movement_result = db.fetch_one(movement_id_query)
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
            db.execute(detail_query, detail_params)
            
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
        result = db.fetch_one(check_query, (material_id, almacen_id))
        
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
            db.execute(update_query, (new_stock, datetime.now(), material_id, almacen_id))
        else:
            # Create new inventory record (only for ingress)
            if tipo_movimiento == 'entrada':
                insert_query = """
                INSERT INTO Inventario (id_almacen, id_material, stock, ultima_actualizacion)
                VALUES (%s, %s, %s, %s)
                """
                db.execute(insert_query, (almacen_id, material_id, cantidad, datetime.now()))

    def get_ingress_history(self, limit=100):
        """Get ingress movement history"""
        query = """
        SELECT 
            m.fecha,
            mat.nombre_material,
            dm.cantidad,
            a.nombre as nombre_almacen
        FROM Movimientos m
        JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        JOIN Materiales mat ON dm.id_material = mat.id_material
        JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
        WHERE m.tipo_movimiento = 'Ingreso por Compra'
        ORDER BY m.fecha DESC
        LIMIT %s
        """
        return db.fetch_all(query, (limit,))

    def get_egress_history(self, limit=100):
        """Get egress movement history"""
        query = """
        SELECT
            m.fecha,
            mat.nombre_material,
            dm.cantidad,
            a.nombre as nombre_almacen
        FROM Movimientos m
        JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        JOIN Materiales mat ON dm.id_material = mat.id_material
        JOIN Almacenes a ON m.id_almacen_origen = a.id_almacen
        WHERE m.tipo_movimiento = 'Salida a Proyecto'
        ORDER BY m.fecha DESC
        LIMIT %s
        """
        return db.fetch_all(query, (limit,))
    
    def get_all_almacenes(self):
        """Get all warehouses"""
        query = "SELECT id_almacen, nombre as nombre_almacen FROM Almacenes ORDER BY nombre_almacen"
        return db.fetch_all(query)
    
    def create_almacen(self, nombre_almacen):
        """Create a new warehouse"""
        query = "INSERT INTO Almacenes (nombre) VALUES (%s)"
        return db.execute(query, (nombre_almacen,), return_id=True)
    
    def get_inventory_metrics(self):
        """Get inventory dashboard metrics"""
        try:
            metrics = {
                'total_materials': 0,
                'total_inventory_value': 0,
                'low_stock_count': 0,
                'total_movements_today': 0
            }
            
            # Total materials with stock
            try:
                total_materials_query = """
                SELECT COUNT(DISTINCT i.id_material) as count
                FROM Inventario i
                WHERE i.stock > 0
                """
                result = db.fetch_all(total_materials_query)
                metrics['total_materials'] = result[0]['count'] if result else 0
            except Exception as e:
                print(f"Error getting total materials: {e}")
            
            # Total inventory value (if we have cost data)
            try:
                value_query = """
                SELECT COALESCE(SUM(i.stock * COALESCE(m.costo_promedio, 0)), 0) as total_value
                FROM Inventario i
                LEFT JOIN Materiales m ON i.id_material = m.id_material
                WHERE i.stock > 0
                """
                result = db.fetch_all(value_query)
                metrics['total_inventory_value'] = result[0]['total_value'] if result else 0
            except Exception as e:
                print(f"Error getting inventory value: {e}")
            
            # Low stock count
            try:
                low_stock_query = """
                SELECT COUNT(*) as count
                FROM Inventario i
                LEFT JOIN Materiales m ON i.id_material = m.id_material
                WHERE i.stock <= COALESCE(m.stock_minimo, 10)
                AND i.stock > 0
                """
                result = db.fetch_all(low_stock_query)
                metrics['low_stock_count'] = result[0]['count'] if result else 0
            except Exception as e:
                print(f"Error getting low stock count: {e}")
            
            # Total movements today
            try:
                movements_query = """
                SELECT COUNT(*) as count
                FROM Movimientos
                WHERE DATE(fecha) = CURDATE()
                """
                result = db.fetch_all(movements_query)
                metrics['total_movements_today'] = result[0]['count'] if result else 0
            except Exception as e:
                print(f"Error getting movements today: {e}")
            
            return metrics
            
        except Exception as e:
            print(f"Error in get_inventory_metrics: {e}")
            return {
                'total_materials': 0,
                'total_inventory_value': 0,
                'low_stock_count': 0,
                'total_movements_today': 0
            }
    
    def get_low_stock_materials(self, threshold_percentage=0.1):
        """Get materials with stock below minimum threshold"""
        try:
            query = """
            SELECT 
                i.id_material,
                m.codigo,
                m.nombre_material,
                i.stock as stock_actual,
                COALESCE(m.stock_minimo, 10) as stock_minimo,
                a.nombre as almacen,
                COALESCE(m.stock_minimo, 10) - i.stock as deficit
            FROM Inventario i
            JOIN Materiales m ON i.id_material = m.id_material
            JOIN Almacenes a ON i.id_almacen = a.id_almacen
            WHERE i.stock <= COALESCE(m.stock_minimo, 10)
            AND i.stock >= 0
            ORDER BY deficit DESC, m.nombre_material
            LIMIT 50
            """
            return db.fetch_all(query)
        except Exception as e:
            print(f"Error getting low stock materials: {e}")
            return []
    
    def get_recent_movements(self, limit=10):
        """Get recent inventory movements"""
        try:
            query = """
            SELECT 
                m.fecha,
                m.tipo_movimiento,
                mat.nombre_material,
                dm.cantidad,
                COALESCE(a_origen.nombre, a_destino.nombre) as almacen,
                u.nombre_completo as usuario
            FROM Movimientos m
            JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            JOIN Materiales mat ON dm.id_material = mat.id_material
            LEFT JOIN Almacenes a_origen ON m.id_almacen_origen = a_origen.id_almacen
            LEFT JOIN Almacenes a_destino ON m.id_almacen_destino = a_destino.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            ORDER BY m.fecha DESC
            LIMIT %s
            """
            return db.fetch_all(query, (limit,))
        except Exception as e:
            print(f"Error getting recent movements: {e}")
            return []
    
    def create_inventory_adjustment(self, adjustment_data):
        """Create inventory adjustment record and update stock"""
        try:
            db.execute("START TRANSACTION")
            
            # Create adjustment movement record
            movement_query = """
            INSERT INTO Movimientos (
                tipo_movimiento, fecha, id_usuario_registra, 
                id_almacen_origen, comentario
            ) VALUES (
                'Ajuste de Inventario', NOW(), %s, %s, %s
            )
            """
            
            movement_params = (
                adjustment_data['user_id'],
                adjustment_data['almacen_id'],
                f"Ajuste: {adjustment_data['reason']} - {adjustment_data.get('notes', '')}"
            )
            
            movement_id = db.execute(movement_query, movement_params, return_id=True)
            
            # Create movement detail
            detail_query = """
            INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
            VALUES (%s, %s, %s)
            """
            
            # Calculate quantity for movement detail (positive for increase, negative for decrease)
            quantity_for_detail = adjustment_data['adjustment_quantity']
            if adjustment_data['adjustment_type'] == 'decrease':
                quantity_for_detail = -quantity_for_detail
            elif adjustment_data['adjustment_type'] == 'set_value':
                quantity_for_detail = adjustment_data['new_stock'] - adjustment_data['previous_stock']
            
            db.execute(detail_query, (movement_id, adjustment_data['material_id'], quantity_for_detail))
            
            # Update inventory stock
            update_query = """
            UPDATE Inventario 
            SET stock = %s, ultima_actualizacion = NOW()
            WHERE id_material = %s AND id_almacen = %s
            """
            
            db.execute(update_query, (
                adjustment_data['new_stock'],
                adjustment_data['material_id'],
                adjustment_data['almacen_id']
            ))
            
            db.execute("COMMIT")
            return movement_id
            
        except Exception as e:
            db.execute("ROLLBACK")
            print(f"Error creating inventory adjustment: {e}")
            return None
    
    def get_inventory_movements(self, filters=None):
        """Get inventory movements with optional filters"""
        try:
            base_query = """
            SELECT 
                m.id_movimiento,
                m.fecha,
                m.tipo_movimiento,
                mat.nombre_material,
                mat.codigo,
                dm.cantidad,
                COALESCE(a_origen.nombre, a_destino.nombre) as almacen,
                u.nombre_completo as usuario,
                m.comentario
            FROM Movimientos m
            JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            JOIN Materiales mat ON dm.id_material = mat.id_material
            LEFT JOIN Almacenes a_origen ON m.id_almacen_origen = a_origen.id_almacen
            LEFT JOIN Almacenes a_destino ON m.id_almacen_destino = a_destino.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            WHERE 1=1
            """
            
            params = []
            
            if filters:
                if filters.get('fecha_inicio'):
                    base_query += " AND DATE(m.fecha) >= %s"
                    params.append(filters['fecha_inicio'])
                
                if filters.get('fecha_fin'):
                    base_query += " AND DATE(m.fecha) <= %s"
                    params.append(filters['fecha_fin'])
                
                if filters.get('material_id'):
                    base_query += " AND dm.id_material = %s"
                    params.append(filters['material_id'])
                
                if filters.get('tipo_movimiento'):
                    base_query += " AND m.tipo_movimiento = %s"
                    params.append(filters['tipo_movimiento'])
                
                if filters.get('almacen_id'):
                    base_query += " AND (m.id_almacen_origen = %s OR m.id_almacen_destino = %s)"
                    params.extend([filters['almacen_id'], filters['almacen_id']])
            
            base_query += " ORDER BY m.fecha DESC LIMIT 500"
            
            return db.fetch_all(base_query, params if params else None)
            
        except Exception as e:
            print(f"Error getting inventory movements: {e}")
            return []
