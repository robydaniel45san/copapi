from backend.domains.salidas.repository import SalidasRepository
from backend.shared.validators import Validators
from datetime import datetime, date
import json

class SalidasService:
    """Salidas domain service layer - handles business logic for output operations"""
    
    def __init__(self):
        self.repository = SalidasRepository()
    
    def get_all_salidas(self, filters=None):
        """Get all output movements with optional filters"""
        try:
            # Parse filters
            fecha_inicio = filters.get('fecha_inicio') if filters else None
            fecha_fin = filters.get('fecha_fin') if filters else None
            id_proyecto = filters.get('id_proyecto') if filters else None
            
            # Validate date formats if provided
            if fecha_inicio:
                try:
                    datetime.strptime(fecha_inicio, '%Y-%m-%d')
                except ValueError:
                    return {'success': False, 'message': 'Formato de fecha inicio inválido. Use YYYY-MM-DD'}
            
            if fecha_fin:
                try:
                    datetime.strptime(fecha_fin, '%Y-%m-%d')
                except ValueError:
                    return {'success': False, 'message': 'Formato de fecha fin inválido. Use YYYY-MM-DD'}
            
            # Validate date range
            if fecha_inicio and fecha_fin:
                if fecha_inicio > fecha_fin:
                    return {'success': False, 'message': 'La fecha inicio no puede ser mayor a la fecha fin'}
            
            salidas = self.repository.get_all_salidas(fecha_inicio, fecha_fin, id_proyecto)
            
            return {
                'success': True, 
                'salidas': salidas,
                'total_registros': len(salidas)
            }
            
        except Exception as e:
            print(f"Error in get_all_salidas service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_salida_by_id(self, salida_id):
        """Get specific output movement by ID"""
        try:
            # Validate ID
            if not salida_id or not isinstance(salida_id, int) or salida_id <= 0:
                return {'success': False, 'message': 'ID de salida inválido'}
            
            salida = self.repository.get_salida_by_id(salida_id)
            
            if not salida:
                return {'success': False, 'message': 'Salida no encontrada'}
            
            return {'success': True, 'salida': salida}
            
        except Exception as e:
            print(f"Error in get_salida_by_id service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def create_salida(self, salida_data, user_id=None):
        """Create new output movement"""
        try:
            print(f"DEBUG - Service received salida data: {salida_data}")
            
            # Set the user who is registering the movement
            if user_id:
                salida_data['id_usuario_registra'] = user_id
            
            # Validate data
            validation_errors = self._validate_salida_data(salida_data)
            if validation_errors:
                return {
                    'success': False, 
                    'message': 'Errores de validación',
                    'errors': validation_errors
                }
            
            # Additional business validations (stock check)
            business_validation = self._validate_business_rules(salida_data)
            if not business_validation['success']:
                return business_validation
            
            # Use manual creation method (more reliable)
            # Skip stored procedure for now as it may not exist
            print("DEBUG - Creating salida with manual method")
            movement_id = self.repository.create_salida_manual(salida_data)
            
            # Check if manual creation returned error
            if isinstance(movement_id, dict) and 'error' in movement_id:
                return {'success': False, 'message': movement_id['error']}
            
            if movement_id:
                return {
                    'success': True, 
                    'message': 'Salida creada exitosamente',
                    'salida_id': movement_id
                }
            else:
                return {'success': False, 'message': 'Error al crear la salida'}
                
        except Exception as e:
            print(f"ERROR in create_salida service: {str(e)}")
            import traceback
            traceback.print_exc()
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_available_materials(self, id_almacen):
        """Get all materials with available stock in a warehouse"""
        try:
            if not id_almacen or not isinstance(id_almacen, int) or id_almacen <= 0:
                return {'success': False, 'message': 'ID de almacén inválido'}
            
            materials = self.repository.get_available_materials_by_warehouse(id_almacen)
            
            return {
                'success': True,
                'materials': materials,
                'total_materials': len(materials)
            }
            
        except Exception as e:
            print(f"Error in get_available_materials service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def check_stock_availability(self, id_almacen, id_material, cantidad):
        """Check if there's enough stock for a specific material"""
        try:
            if not all([id_almacen, id_material, cantidad]):
                return {'success': False, 'message': 'Parámetros incompletos'}
            
            available = self.repository.check_stock_availability(id_almacen, id_material, cantidad)
            
            return {
                'success': True,
                'available': available,
                'message': 'Stock disponible' if available else 'Stock insuficiente'
            }
            
        except Exception as e:
            print(f"Error in check_stock_availability service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_dashboard_data(self):
        """Get dashboard data for salidas"""
        try:
            # Get dashboard metrics with error handling
            try:
                metrics = self.repository.get_salidas_dashboard_metrics()
                # Ensure metrics has default values
                if not metrics or not isinstance(metrics, dict):
                    metrics = {
                        'salidas_hoy': 0,
                        'total_salidas': 0,
                        'proyectos_activos': 0,
                        'total_materiales_diferentes': 0
                    }
            except Exception as e:
                print(f"Error getting metrics: {e}")
                # Return default metrics on error
                metrics = {
                    'salidas_hoy': 0,
                    'total_salidas': 0,
                    'proyectos_activos': 0,
                    'total_materiales_diferentes': 0
                }
            
            # Get recent salidas with error handling
            try:
                today = date.today()
                this_month_start = today.replace(day=1).strftime('%Y-%m-%d')
                today_str = today.strftime('%Y-%m-%d')
                
                recent_salidas = self.repository.get_all_salidas(
                    fecha_inicio=this_month_start, 
                    fecha_fin=today_str
                )
                
                # Limit to most recent 10 and ensure it's a list
                recent_salidas = recent_salidas[:10] if recent_salidas and isinstance(recent_salidas, list) else []
                
            except Exception as e:
                print(f"Error getting recent salidas: {e}")
                # Return empty list on error
                recent_salidas = []
            
            return {
                'success': True,
                'dashboard': {
                    'metrics': metrics,
                    'salidas_recientes': recent_salidas
                }
            }
            
        except Exception as e:
            print(f"Error in get_dashboard_data service: {e}")
            import traceback
            traceback.print_exc()
            return {
                'success': True,  # Return success with empty data instead of error
                'dashboard': {
                    'metrics': {
                        'salidas_hoy': 0,
                        'total_salidas': 0,
                        'proyectos_activos': 0,
                        'total_materiales_diferentes': 0
                    },
                    'salidas_recientes': []
                },
                'warning': 'Algunos datos del dashboard no pudieron cargarse'
            }
    
    def _validate_salida_data(self, salida_data):
        """Private method to validate output data"""
        errors = []
        
        # Basic required fields validation
        required_fields = {
            'id_proyecto': 'Proyecto es requerido',
            'id_almacen_origen': 'Almacén origen es requerido',
            'materiales': 'Debe incluir al menos un material'
        }
        
        for field, message in required_fields.items():
            if not salida_data.get(field):
                errors.append(message)
        
        # Validate project ID
        if salida_data.get('id_proyecto'):
            if not isinstance(salida_data['id_proyecto'], int) or salida_data['id_proyecto'] <= 0:
                errors.append('ID de proyecto debe ser un número positivo')
        
        # Validate warehouse ID
        if salida_data.get('id_almacen_origen'):
            if not isinstance(salida_data['id_almacen_origen'], int) or salida_data['id_almacen_origen'] <= 0:
                errors.append('ID de almacén debe ser un número positivo')
        
        # Validate materials array
        materiales = salida_data.get('materiales', [])
        if not isinstance(materiales, list) or len(materiales) == 0:
            errors.append('Debe incluir al menos un material')
        else:
            for i, material in enumerate(materiales):
                # Validate material structure
                if not isinstance(material, dict):
                    errors.append(f'Material {i+1}: formato inválido')
                    continue
                
                # Validate material ID
                if not material.get('id_material'):
                    errors.append(f'Material {i+1}: ID de material es requerido')
                elif not isinstance(material['id_material'], int) or material['id_material'] <= 0:
                    errors.append(f'Material {i+1}: ID de material debe ser un número positivo')
                
                # Validate quantity
                if not material.get('cantidad'):
                    errors.append(f'Material {i+1}: cantidad es requerida')
                else:
                    try:
                        cantidad = float(material['cantidad'])
                        if cantidad <= 0:
                            errors.append(f'Material {i+1}: cantidad debe ser mayor a cero')
                        material['cantidad'] = cantidad  # Convert to float
                    except (ValueError, TypeError):
                        errors.append(f'Material {i+1}: cantidad debe ser un número válido')
        
        # Validate comment length if provided
        if salida_data.get('comentario') and len(salida_data['comentario']) > 500:
            errors.append('El comentario no puede exceder 500 caracteres')
        
        return errors if errors else None
    
    def _validate_business_rules(self, salida_data):
        """Private method to validate business rules for salidas"""
        try:
            # Check stock availability for all materials
            id_almacen = salida_data.get('id_almacen_origen')
            
            for material in salida_data.get('materiales', []):
                id_material = material.get('id_material')
                cantidad = material.get('cantidad')
                
                stock_available = self.repository.check_stock_availability(
                    id_almacen, id_material, cantidad
                )
                
                if not stock_available:
                    return {
                        'success': False, 
                        'message': f'Stock insuficiente para material ID: {id_material}'
                    }
            
            return {'success': True}
            
        except Exception as e:
            print(f"Error in _validate_business_rules: {e}")
            return {'success': False, 'message': 'Error validando reglas de negocio'}
    
    def export_salidas(self, filters=None):
        """Export salidas data to CSV format"""
        try:
            # Get salidas data
            result = self.get_all_salidas(filters)
            
            if not result['success']:
                return result
            
            salidas = result['salidas']
            
            # Convert to CSV format (basic implementation)
            csv_data = "ID,Fecha,Proyecto,Almacén,Usuario,Total Materiales,Comentario\n"
            
            for salida in salidas:
                # Safe handling of None values
                comentario = salida.get('comentario', '') or ''
                comentario_safe = comentario.replace(',', ';') if comentario else ''
                
                csv_data += f"{salida.get('id_movimiento', '')},{salida.get('fecha', '')},{salida.get('nombre_proyecto', '') or ''},{salida.get('almacen_origen', '') or ''},{salida.get('usuario_registra', '') or ''},{salida.get('total_materiales', 0)},{comentario_safe}\n"
            
            return {
                'success': True,
                'csv_data': csv_data,
                'filename': f'salidas_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
            }
            
        except Exception as e:
            print(f"Error in export_salidas service: {e}")
            return {'success': False, 'message': 'Error exportando datos'}
