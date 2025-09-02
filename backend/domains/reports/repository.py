from backend.config.database import db

class ReportsRepository:
    """Reports repository layer - optimized for Spanish DB structure"""
    
    def get_inventory_report(self):
        """Get inventory report"""
        query = """
        SELECT m.codigo, m.nombre_material, m.descripcion,
               COALESCE(i.stock, 0) as stock_actual
        FROM Materiales m
        LEFT JOIN Inventario i ON m.id_material = i.id_material
        ORDER BY m.nombre_material
        """
        return db.execute_query(query)
    
    def get_movements_report(self, date_from=None, date_to=None):
        """Get movements report"""
        query = """
        SELECT m.fecha as fecha_movimiento, dm.cantidad, m.comentario as observaciones,
               mat.codigo, mat.nombre_material,
               u.nombre_completo as usuario,
               m.tipo_movimiento
        FROM Movimientos m
        JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        JOIN Materiales mat ON dm.id_material = mat.id_material
        JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
        WHERE 1=1
        """
        params = []
        
        if date_from:
            query += " AND m.fecha >= %s"
            params.append(date_from)
        
        if date_to:
            query += " AND m.fecha <= %s"
            params.append(date_to)
        
        query += " ORDER BY m.fecha DESC"
        
        return db.execute_query(query, params)
    
    def get_projects_report(self):
        """Get projects report"""
        query = """
        SELECT p.codigo, p.nombre_proyecto, p.descripcion, p.estado,
               p.fecha_inicio, p.fecha_fin, p.presupuesto,
               u.nombre_completo as supervisor
        FROM Proyectos p
        LEFT JOIN Usuarios u ON p.id_usuario = u.id_usuario
        ORDER BY p.nombre_proyecto
        """
        return db.execute_query(query)
    
    def get_low_stock_report(self):
        """Get low stock materials report"""
        query = """
        SELECT m.codigo, m.nombre_material,
               i.stock as stock_actual
        FROM Materiales m
        JOIN Inventario i ON m.id_material = i.id_material
        ORDER BY m.nombre_material
        """
        return db.execute_query(query)
    
    def get_monthly_summary(self, year, month):
        """Get monthly movements summary"""
        query = """
        SELECT
            DATE(m.fecha) as fecha,
            COUNT(dm.cantidad) as total_movimientos,
            SUM(CASE WHEN m.tipo_movimiento = 'Ingreso por Compra' THEN dm.cantidad ELSE 0 END) as total_ingresos,
            SUM(CASE WHEN m.tipo_movimiento = 'Salida a Proyecto' THEN dm.cantidad ELSE 0 END) as total_egresos
        FROM Movimientos m
        JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
        WHERE YEAR(m.fecha) = %s AND MONTH(m.fecha) = %s
        GROUP BY DATE(m.fecha)
        ORDER BY fecha
        """
        return db.execute_query(query, [year, month])
    
    def get_supplier_performance(self):
        """Get supplier performance report"""
        query = """
        SELECT 
            m.proveedor,
            COUNT(DISTINCT m.id_material) as materiales_suministrados,
            AVG(m.precio_unitario) as precio_promedio,
            COUNT(mov.id_movimiento) as movimientos_totales
        FROM Materiales m
        LEFT JOIN Movimientos mov ON m.id_material = mov.id_material
        WHERE m.proveedor IS NOT NULL AND m.proveedor != ''
        GROUP BY m.proveedor
        ORDER BY materiales_suministrados DESC
        """
        return db.execute_query(query)
