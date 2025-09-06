from backend.shared.database import db
from datetime import datetime, date

class SalidasRepository:
    """Salidas repository layer - handles data access for output operations"""
    
    def get_all_salidas(self, fecha_inicio=None, fecha_fin=None, id_proyecto=None):
        """Get all output movements (Salida por Uso) with optional filters"""
        try:
            base_query = """
            SELECT 
                m.id_movimiento,
                m.fecha,
                COALESCE(m.comentario, '') as comentario,
                COALESCE(p.nombre_proyecto, 'Sin proyecto') as nombre_proyecto,
                COALESCE(p.id_proyecto, 0) as id_proyecto,
                COALESCE(a.nombre, 'Sin almacén') as almacen_origen,
                COALESCE(a.id_almacen, 0) as id_almacen,
                COALESCE(u.nombre_completo, 'Usuario desconocido') as usuario_registra,
                COUNT(DISTINCT dm.id_detalle_movimiento) as total_materiales
            FROM Movimientos m
            LEFT JOIN Proyectos p ON m.id_proyecto = p.id_proyecto
            LEFT JOIN Almacenes a ON m.id_almacen_origen = a.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            LEFT JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            WHERE m.tipo_movimiento = 'Salida a Proyecto'
            """
            
            params = []
            
            # Add date filters if provided
            if fecha_inicio:
                base_query += " AND DATE(m.fecha) >= %s"
                params.append(fecha_inicio)
                
            if fecha_fin:
                base_query += " AND DATE(m.fecha) <= %s"
                params.append(fecha_fin)
                
            if id_proyecto and id_proyecto > 0:
                base_query += " AND m.id_proyecto = %s"
                params.append(id_proyecto)
            
            base_query += """
            GROUP BY m.id_movimiento, m.fecha, m.comentario, p.nombre_proyecto, 
                     p.id_proyecto, a.nombre, a.id_almacen, u.nombre_completo
            ORDER BY m.fecha DESC
            LIMIT 100
            """
            
            result = db.fetch_all(base_query, params if params else None)
            return result if result else []
            
        except Exception as e:
            print(f"Error in get_all_salidas: {e}")
            import traceback
            traceback.print_exc()
            return []  # Return empty list on error
    
    def get_salida_by_id(self, salida_id):
        """Get specific output movement with details"""
        try:
            query = """
            SELECT 
                m.id_movimiento,
                m.fecha,
                COALESCE(m.comentario, '') as comentario,
                COALESCE(p.nombre_proyecto, 'Sin proyecto') as nombre_proyecto,
                COALESCE(p.id_proyecto, 0) as id_proyecto,
                COALESCE(a.nombre, 'Sin almacén') as almacen_origen,
                COALESCE(a.id_almacen, 0) as id_almacen,
                COALESCE(u.nombre_completo, 'Usuario desconocido') as usuario_registra,
                COALESCE(u.id_usuario, 0) as id_usuario
            FROM Movimientos m
            LEFT JOIN Proyectos p ON m.id_proyecto = p.id_proyecto
            LEFT JOIN Almacenes a ON m.id_almacen_origen = a.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            WHERE m.id_movimiento = %s AND m.tipo_movimiento = 'Salida a Proyecto'
            """
            
            result = db.fetch_all(query, (salida_id,))
            if not result:
                return None
                
            salida = result[0]
            
            # Get movement details (materials) with error handling
            try:
                details_query = """
                SELECT 
                    dm.id_detalle_movimiento,
                    dm.cantidad,
                    mat.id_material,
                    COALESCE(mat.codigo, '') as codigo,
                    COALESCE(mat.nombre_material, 'Material desconocido') as nombre_material,
                    COALESCE(mat.descripcion, '') as descripcion,
                    COALESCE(inv.stock, 0) as stock_disponible
                FROM DetalleMovimiento dm
                JOIN Materiales mat ON dm.id_material = mat.id_material
                LEFT JOIN Inventario inv ON (dm.id_material = inv.id_material AND inv.id_almacen = %s)
                WHERE dm.id_movimiento = %s
                ORDER BY mat.nombre_material
                """
                
                salida['materiales'] = db.fetch_all(details_query, (salida.get('id_almacen', 0), salida_id))
                
                # Ensure materiales is always a list
                if not salida['materiales']:
                    salida['materiales'] = []
                    
            except Exception as e:
                print(f"Error getting materials for salida {salida_id}: {e}")
                salida['materiales'] = []
            
            return salida
            
        except Exception as e:
            print(f"Error in get_salida_by_id: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    def create_salida_with_stored_procedure(self, salida_data):
        """Create output movement using stored procedure"""
        try:
            # Extract main movement data
            id_usuario_registra = salida_data.get('id_usuario_registra')
            id_proyecto = salida_data.get('id_proyecto')
            id_almacen_origen = salida_data.get('id_almacen_origen')
            comentario = salida_data.get('comentario', '')
            
            # Get materials list
            materiales = salida_data.get('materiales', [])
            
            if not materiales:
                return None
                
            # Use stored procedure for each material (assuming similar to ingresos)
            db.execute("START TRANSACTION")
            
            movement_id = None
            for material in materiales:
                # First check if there's enough stock
                stock_check = self.check_stock_availability(
                    id_almacen_origen, 
                    material.get('id_material'), 
                    material.get('cantidad')
                )
                
                if not stock_check:
                    db.execute("ROLLBACK")
                    return {'error': f'Stock insuficiente para material {material.get("id_material")}'}
                
                # Call stored procedure for salida (would need to be created in DB)
                result = db.call_procedure(
                    'sp_registrar_salida_proyecto',
                    (
                        id_usuario_registra,
                        id_proyecto, 
                        id_almacen_origen,
                        comentario,
                        material.get('id_material'),
                        material.get('cantidad')
                    )
                )
                
                # Get the movement ID from the first material
                if movement_id is None:
                    movement_query = "SELECT LAST_INSERT_ID() as movement_id"
                    movement_result = db.fetch_all(movement_query)
                    if movement_result:
                        movement_id = movement_result[0]['movement_id']
            
            db.execute("COMMIT")
            return movement_id
            
        except Exception as e:
            db.execute("ROLLBACK")
            print(f"Error creating salida with SP: {e}")
            return {'error': str(e)}
    
    def create_salida_manual(self, salida_data):
        """Create output movement manually (fallback method)"""
        try:
            db.execute("START TRANSACTION")
            
            # First, validate stock for all materials
            for material in salida_data.get('materiales', []):
                stock_check = self.check_stock_availability(
                    salida_data.get('id_almacen_origen'),
                    material.get('id_material'),
                    material.get('cantidad')
                )
                if not stock_check:
                    db.execute("ROLLBACK")
                    return {'error': f'Stock insuficiente para material {material.get("id_material")}'}
            
            # Insert main movement
            movement_query = """
            INSERT INTO Movimientos (
                tipo_movimiento, fecha, id_usuario_registra, 
                id_proyecto, id_almacen_origen, comentario
            ) VALUES (
                'Salida a Proyecto', NOW(), %s, %s, %s, %s
            )
            """
            
            movement_params = (
                salida_data.get('id_usuario_registra'),
                salida_data.get('id_proyecto'),
                salida_data.get('id_almacen_origen'),
                salida_data.get('comentario', '')
            )
            
            movement_id = db.execute(movement_query, movement_params, return_id=True)
            
            if not movement_id:
                db.execute("ROLLBACK")
                return None
            
            # Insert movement details and update inventory
            for material in salida_data.get('materiales', []):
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
                
                # Update inventory (decrease stock)
                inventory_query = """
                UPDATE Inventario 
                SET stock = stock - %s, ultima_actualizacion = NOW()
                WHERE id_almacen = %s AND id_material = %s
                """
                
                inventory_params = (
                    material.get('cantidad'),
                    salida_data.get('id_almacen_origen'),
                    material.get('id_material')
                )
                
                db.execute(inventory_query, inventory_params)
            
            db.execute("COMMIT")
            return movement_id
            
        except Exception as e:
            db.execute("ROLLBACK")
            print(f"Error creating salida manually: {e}")
            return {'error': str(e)}
    
    def check_stock_availability(self, id_almacen, id_material, cantidad_requerida):
        """Check if there's enough stock for a material in a warehouse"""
        query = """
        SELECT stock 
        FROM Inventario 
        WHERE id_almacen = %s AND id_material = %s
        """
        
        result = db.fetch_all(query, (id_almacen, id_material))
        
        if not result:
            return False
        
        stock_actual = result[0]['stock']
        return stock_actual >= cantidad_requerida
    
    def get_available_materials_by_warehouse(self, id_almacen):
        """Get all materials with available stock in a specific warehouse"""
        try:
            query = """
            SELECT 
                m.id_material,
                COALESCE(m.codigo, '') as codigo,
                COALESCE(m.nombre_material, 'Material sin nombre') as nombre_material,
                COALESCE(m.descripcion, '') as descripcion,
                COALESCE(i.stock, 0) as stock_disponible
            FROM Materiales m
            LEFT JOIN Inventario i ON (m.id_material = i.id_material AND i.id_almacen = %s)
            WHERE COALESCE(i.stock, 0) > 0
            ORDER BY m.nombre_material
            LIMIT 500
            """
            
            result = db.fetch_all(query, (id_almacen,))
            return result if result else []
            
        except Exception as e:
            print(f"Error in get_available_materials_by_warehouse: {e}")
            import traceback
            traceback.print_exc()
            return []  # Return empty list on error
    
    def get_salidas_dashboard_metrics(self, fecha_inicio=None, fecha_fin=None):
        """Get dashboard metrics for salidas"""
        try:
            today = datetime.now().date()
            
            # Initialize default metrics
            metrics = {
                'salidas_hoy': 0,
                'total_salidas': 0,
                'proyectos_activos': 0,
                'total_materiales_diferentes': 0
            }
            
            # Salidas today
            try:
                salidas_hoy_query = """
                SELECT COUNT(*) as count
                FROM Movimientos 
                WHERE tipo_movimiento = 'Salida a Proyecto'
                AND DATE(fecha) = %s
                """
                salidas_hoy = db.fetch_all(salidas_hoy_query, (today,))
                metrics['salidas_hoy'] = salidas_hoy[0]['count'] if salidas_hoy and salidas_hoy[0] else 0
            except Exception as e:
                print(f"Error getting salidas_hoy: {e}")
                metrics['salidas_hoy'] = 0
            
            # Total salidas this month
            try:
                current_month = today.replace(day=1)
                
                salidas_mes_query = """
                SELECT COUNT(*) as count
                FROM Movimientos 
                WHERE tipo_movimiento = 'Salida a Proyecto'
                AND DATE(fecha) >= %s
                """
                salidas_mes = db.fetch_all(salidas_mes_query, (current_month,))
                metrics['total_salidas'] = salidas_mes[0]['count'] if salidas_mes and salidas_mes[0] else 0
            except Exception as e:
                print(f"Error getting total_salidas: {e}")
                metrics['total_salidas'] = 0
            
            # Active projects with recent salidas
            try:
                proyectos_activos_query = """
                SELECT COUNT(DISTINCT id_proyecto) as count
                FROM Movimientos 
                WHERE tipo_movimiento = 'Salida a Proyecto'
                AND DATE(fecha) >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                AND id_proyecto IS NOT NULL
                """
                proyectos_activos = db.fetch_all(proyectos_activos_query)
                metrics['proyectos_activos'] = proyectos_activos[0]['count'] if proyectos_activos and proyectos_activos[0] else 0
            except Exception as e:
                print(f"Error getting proyectos_activos: {e}")
                metrics['proyectos_activos'] = 0
            
            # Total different materials used
            try:
                materiales_usados_query = """
                SELECT COUNT(DISTINCT dm.id_material) as count
                FROM Movimientos m
                JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
                WHERE m.tipo_movimiento = 'Salida a Proyecto'
                AND DATE(m.fecha) >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                """
                materiales_usados = db.fetch_all(materiales_usados_query)
                metrics['total_materiales_diferentes'] = materiales_usados[0]['count'] if materiales_usados and materiales_usados[0] else 0
            except Exception as e:
                print(f"Error getting total_materiales_diferentes: {e}")
                metrics['total_materiales_diferentes'] = 0
            
            return metrics
            
        except Exception as e:
            print(f"Error in get_salidas_dashboard_metrics: {e}")
            import traceback
            traceback.print_exc()
            # Return default metrics on any error
            return {
                'salidas_hoy': 0,
                'total_salidas': 0,
                'proyectos_activos': 0,
                'total_materiales_diferentes': 0
            }
