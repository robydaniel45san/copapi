from backend.domains.inventory.repository import InventoryRepository
from backend.domains.materials.repository import MaterialsRepository
from datetime import datetime

class DashboardService:
    """Dashboard service for generating dashboard data"""
    
    def __init__(self):
        self.inventory_repository = InventoryRepository()
        self.materials_repository = MaterialsRepository()
    
    def get_dashboard_data(self):
        """Get comprehensive dashboard data"""
        try:
            # Get all current stock data
            stock_data = self.inventory_repository.get_stock()
            
            # Filter low stock items (stock < 10)
            low_stock_items = [
                {
                    'id_material': item['id_material'],
                    'nombre_material': item['nombre_material'],
                    'codigo': item['material_codigo'],
                    'stock_actual': item['stock_actual'],
                    'nombre_almacen': item['nombre_almacen']
                }
                for item in stock_data 
                if item['stock_actual'] < 10
            ]
            
            # Get last movements (last 10 movements)
            last_movements = self._get_last_movements()
            
            # Get last inventory entries (last 5 entries)
            last_entries = self._get_last_inventory_entries()
            
            # Get inventory summary
            inventory_summary = self._get_inventory_summary(stock_data)
            
            return {
                'low_stock': low_stock_items[:4],  # Limit to 4 items
                'last_movements': last_movements[:4],  # Limit to 4 items
                'last_entries': last_entries[:4],  # Limit to 4 items
                'inventory_summary': inventory_summary
            }
            
        except Exception as e:
            print(f"Error getting dashboard data: {e}")
            raise e
    
    def _get_last_movements(self):
        """Get last movements from both ingress and egress"""
        try:
            # Get ingress movements
            ingress_query = """
            SELECT 
                'Ingreso' as tipo,
                m.fecha,
                mat.nombre_material,
                dm.cantidad,
                a.nombre as almacen,
                u.nombre as usuario
            FROM Movimientos m
            JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            JOIN Materiales mat ON dm.id_material = mat.id_material
            JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            WHERE m.tipo_movimiento = 'Ingreso por Compra'
            ORDER BY m.fecha DESC
            LIMIT 5
            """
            
            # Get egress movements
            egress_query = """
            SELECT 
                'Salida' as tipo,
                m.fecha,
                mat.nombre_material,
                dm.cantidad,
                a.nombre as almacen,
                u.nombre as usuario,
                p.nombre_proyecto
            FROM Movimientos m
            JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            JOIN Materiales mat ON dm.id_material = mat.id_material
            JOIN Almacenes a ON m.id_almacen_origen = a.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            LEFT JOIN Proyectos p ON m.id_proyecto = p.id_proyecto
            WHERE m.tipo_movimiento = 'Salida a Proyecto'
            ORDER BY m.fecha DESC
            LIMIT 5
            """
            
            from backend.shared.database import db
            ingress_movements = db.fetch_all(ingress_query)
            egress_movements = db.fetch_all(egress_query)
            
            # Combine and sort by date
            all_movements = ingress_movements + egress_movements
            all_movements.sort(key=lambda x: x['fecha'], reverse=True)
            
            return all_movements[:10]  # Return last 10 movements
            
        except Exception as e:
            print(f"Error getting last movements: {e}")
            return []
    
    def _get_last_inventory_entries(self):
        """Get last inventory entries"""
        try:
            query = """
            SELECT 
                m.fecha,
                mat.nombre_material,
                dm.cantidad,
                a.nombre as almacen,
                u.nombre as usuario
            FROM Movimientos m
            JOIN DetalleMovimiento dm ON m.id_movimiento = dm.id_movimiento
            JOIN Materiales mat ON dm.id_material = mat.id_material
            JOIN Almacenes a ON m.id_almacen_destino = a.id_almacen
            LEFT JOIN Usuarios u ON m.id_usuario_registra = u.id_usuario
            WHERE m.tipo_movimiento = 'Ingreso por Compra'
            ORDER BY m.fecha DESC
            LIMIT 5
            """
            
            from backend.shared.database import db
            return db.fetch_all(query)
            
        except Exception as e:
            print(f"Error getting last inventory entries: {e}")
            return []
    
    def _get_inventory_summary(self, stock_data):
        """Get inventory summary statistics"""
        try:
            total_items = len(stock_data)
            total_stock = sum(item['stock_actual'] for item in stock_data)
            low_stock_count = sum(1 for item in stock_data if item['stock_actual'] < 10)
            
            return {
                'total_items': total_items,
                'total_stock': total_stock,
                'low_stock_count': low_stock_count
            }
            
        except Exception as e:
            print(f"Error getting inventory summary: {e}")
            return {
                'total_items': 0,
                'total_stock': 0,
                'low_stock_count': 0
            }