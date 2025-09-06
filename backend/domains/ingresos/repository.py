from backend.shared.database import db
from datetime import datetime, date

class IngresosRepository:
    """Ingresos repository layer - handles data access for income operations"""
    
    def get_all_ingresos(self, fecha_inicio=None, fecha_fin=None, id_proveedor=None):
        """Get all income movements (Ingreso por Compra) with optional filters"""
        base_query = """
        SELECT 
            m.id_movimiento,
            m.fecha,
            m.comentario,
            p.nombre_proveedor,
            p.id_proveedor,
            a.nombre as almacen_destino,
            a.id_almacen,
            u.nombre_completo as usuario_registra,
            COUNT(dm.id_detalle_movimiento) as total_materiales
        FROM Movimientos m
        LEFT JOIN Proveedores p ON m.id_proveedor = p.id_proveedor
        LEFT JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
        LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
        LEFT JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        WHERE m.tipo_movimiento = 'Ingreso por Compra'
        """
        
        params = []
        
        # Add date filters if provided
        if fecha_inicio:
            base_query += " AND DATE(m.fecha) >= %s"
            params.append(fecha_inicio)
            
        if fecha_fin:
            base_query += " AND DATE(m.fecha) <= %s"
            params.append(fecha_fin)
            
        if id_proveedor:
            base_query += " AND m.id_proveedor = %s"
            params.append(id_proveedor)
        
        base_query += """
        GROUP BY m.id_movimiento, m.fecha, m.comentario, p.nombre_proveedor, 
                 p.id_proveedor, a.nombre, a.id_almacen, u.nombre_completo
        ORDER BY m.fecha DESC
        """
        
        return db.fetch_all(base_query, params if params else None)
    
    def get_ingreso_by_id(self, ingreso_id):
        """Get specific income movement with details"""
        query = """
        SELECT 
            m.id_movimiento,
            m.fecha,
            m.comentario,
            p.nombre_proveedor,
            p.id_proveedor,
            a.nombre as almacen_destino,
            a.id_almacen,
            u.nombre_completo as usuario_registra,
            u.id_usuario
        FROM Movimientos m
        LEFT JOIN Proveedores p ON m.id_proveedor = p.id_proveedor
        LEFT JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
        LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
        WHERE m.id_movimiento = %s AND m.tipo_movimiento = 'Ingreso por Compra'
        """
        
        result = db.fetch_all(query, (ingreso_id,))
        if not result:
            return None
            
        ingreso = result[0]
        
        # Get movement details (materials)
        details_query = """
        SELECT 
            dm.id_detalle_movimiento,
            dm.cantidad,
            mat.id_material,
            mat.codigo,
            mat.nombre_material,
            mat.descripcion
        FROM DetalleMovimiento dm
        JOIN Materiales mat ON dm.id_material = mat.id_material
        WHERE dm.id_movimiento = %s
        ORDER BY mat.nombre_material
        """
        
        ingreso['materiales'] = db.fetch_all(details_query, (ingreso_id,))
        
        return ingreso
    
    def create_ingreso_with_stored_procedure(self, ingreso_data):
        """Create income movement using stored procedure"""
        try:
            # Extract main movement data
            id_usuario_registra = ingreso_data.get('id_usuario_registra')
            id_proveedor = ingreso_data.get('id_proveedor')
            id_almacen_destino = ingreso_data.get('id_almacen_destino')
            comentario = ingreso_data.get('comentario', '')
            
            # Get materials list
            materiales = ingreso_data.get('materiales', [])
            
            if not materiales:
                return None
                
            # Use stored procedure for each material (the existing sp_registrar_ingreso_compra handles one material)
            # For multiple materials, we'll call it multiple times within a transaction
            
            db.execute("START TRANSACTION")
            
            movement_id = None
            for material in materiales:
                result = db.call_procedure(
                    'sp_registrar_ingreso_compra',
                    (
                        id_usuario_registra,
                        id_proveedor, 
                        id_almacen_destino,
                        comentario,
                        material.get('id_material'),
                        material.get('cantidad')
                    )
                )
                
                # Get the movement ID from the first material (all will have same movement in our case)
                if movement_id is None:
                    # Get the last inserted movement ID
                    movement_query = "SELECT LAST_INSERT_ID() as movement_id"
                    movement_result = db.fetch_all(movement_query)
                    if movement_result:
                        movement_id = movement_result[0]['movement_id']
            
            db.execute("COMMIT")
            return movement_id
            
        except Exception as e:
            db.execute("ROLLBACK")
            print(f"Error creating ingreso with SP: {e}")
            return None
    
    def create_ingreso_manual(self, ingreso_data):
        """Create income movement manually (fallback if SP doesn't work as expected)"""
        try:
            db.execute("START TRANSACTION")
            
            # Insert main movement
            movement_query = """
            INSERT INTO Movimientos (
                tipo_movimiento, fecha, id_usuario_registra, 
                id_proveedor, id_almacen_destino, comentario, id_proyecto
            ) VALUES (
                'Ingreso por Compra', NOW(), %s, %s, %s, %s, NULL
            )
            """
            
            movement_params = (
                ingreso_data.get('id_usuario_registra'),
                ingreso_data.get('id_proveedor'),
                ingreso_data.get('id_almacen_destino'),
                ingreso_data.get('comentario', '')
            )
            
            movement_id = db.execute(movement_query, movement_params, return_id=True)
            
            if not movement_id:
                db.execute("ROLLBACK")
                return None
            
            # Insert movement details and update inventory
            for material in ingreso_data.get('materiales', []):
                # Insert detail
                detail_query = """
                INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
                VALUES (%s, %s, %s)
                """
                
                detail_params = (
                    movement_id,
                    material.get('id_material'),
                    material.get('cantidad')
                )
                
                db.execute(detail_query, detail_params)
                
                # Update inventory
                inventory_query = """
                INSERT INTO Inventario (id_almacen, id_material, stock, ultima_actualizacion)
                VALUES (%s, %s, %s, NOW())
                ON DUPLICATE KEY UPDATE
                    stock = stock + %s,
                    ultima_actualizacion = NOW()
                """
                
                inventory_params = (
                    ingreso_data.get('id_almacen_destino'),
                    material.get('id_material'),
                    material.get('cantidad'),
                    material.get('cantidad')
                )
                
                db.execute(inventory_query, inventory_params)
            
            # Insert into Bitacora
            bitacora_query = """
            INSERT INTO Bitacora (id_usuario, operacion, tablaAfectada, descripcion)
            VALUES (%s, 'CREATE', 'Movimientos', %s)
            """
            
            bitacora_params = (
                ingreso_data.get('id_usuario_registra'),
                f'Usuario registró Ingreso de Compra con ID {movement_id}.'
            )
            
            db.execute(bitacora_query, bitacora_params)
            
            db.execute("COMMIT")
            return movement_id
            
        except Exception as e:
            db.execute("ROLLBACK")
            print(f"Error creating ingreso manually: {e}")
            return None
    
    def get_ingresos_summary_by_period(self, fecha_inicio=None, fecha_fin=None):
        """Get summary of incomes by period"""
        query = """
        SELECT 
            DATE(m.fecha) as fecha,
            COUNT(m.id_movimiento) as total_ingresos,
            COUNT(DISTINCT p.id_proveedor) as total_proveedores,
            COUNT(DISTINCT dm.id_material) as total_materiales_diferentes,
            SUM(dm.cantidad) as cantidad_total_materiales
        FROM Movimientos m
        LEFT JOIN Proveedores p ON m.id_proveedor = p.id_proveedor
        LEFT JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        WHERE m.tipo_movimiento = 'Ingreso por Compra'
        """
        
        params = []
        
        if fecha_inicio:
            query += " AND DATE(m.fecha) >= %s"
            params.append(fecha_inicio)
            
        if fecha_fin:
            query += " AND DATE(m.fecha) <= %s"
            params.append(fecha_fin)
            
        query += """
        GROUP BY DATE(m.fecha)
        ORDER BY fecha DESC
        """
        
        return db.fetch_all(query, params if params else None)
    
    def get_ingresos_by_proveedor(self, fecha_inicio=None, fecha_fin=None):
        """Get income summary grouped by supplier"""
        query = """
        SELECT 
            p.id_proveedor,
            p.nombre_proveedor,
            COUNT(m.id_movimiento) as total_ingresos,
            COUNT(DISTINCT dm.id_material) as materiales_diferentes,
            SUM(dm.cantidad) as cantidad_total
        FROM Movimientos m
        JOIN Proveedores p ON m.id_proveedor = p.id_proveedor
        LEFT JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        WHERE m.tipo_movimiento = 'Ingreso por Compra'
        """
        
        params = []
        
        if fecha_inicio:
            query += " AND DATE(m.fecha) >= %s"
            params.append(fecha_inicio)
            
        if fecha_fin:
            query += " AND DATE(m.fecha) <= %s"
            params.append(fecha_fin)
            
        query += """
        GROUP BY p.id_proveedor, p.nombre_proveedor
        ORDER BY total_ingresos DESC
        """
        
        return db.fetch_all(query, params if params else None)
    
    def get_recent_ingresos(self, limit=10):
        """Get most recent income movements"""
        query = """
        SELECT 
            m.id_movimiento,
            m.fecha,
            p.nombre_proveedor,
            a.nombre as almacen_destino,
            COUNT(dm.id_detalle_movimiento) as total_materiales
        FROM Movimientos m
        LEFT JOIN Proveedores p ON m.id_proveedor = p.id_proveedor
        LEFT JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
        LEFT JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        WHERE m.tipo_movimiento = 'Ingreso por Compra'
        GROUP BY m.id_movimiento, m.fecha, p.nombre_proveedor, a.nombre
        ORDER BY m.fecha DESC
        LIMIT %s
        """
        
        return db.fetch_all(query, (limit,))
    
    def validate_ingreso_data(self, ingreso_data):
        """Validate income data before creation"""
        errors = []
        
        # Check required fields
        required_fields = ['id_usuario_registra', 'id_proveedor', 'id_almacen_destino', 'materiales']
        for field in required_fields:
            if not ingreso_data.get(field):
                errors.append(f'Campo requerido: {field}')
        
        # Check materials
        materiales = ingreso_data.get('materiales', [])
        if not materiales:
            errors.append('Debe incluir al menos un material')
        else:
            for i, material in enumerate(materiales):
                if not material.get('id_material'):
                    errors.append(f'Material {i+1}: ID de material requerido')
                if not material.get('cantidad') or material.get('cantidad') <= 0:
                    errors.append(f'Material {i+1}: Cantidad debe ser mayor a 0')
        
        return errors
