from backend.domains.ingresos.repository import IngresosRepository
from backend.shared.validators import Validators
from datetime import datetime, date
import json

class IngresosService:
    """Ingresos domain service layer - handles business logic for income operations"""
    
    def __init__(self):
        self.repository = IngresosRepository()
    
    def get_all_ingresos(self, filters=None):
        """Get all income movements with optional filters"""
        try:
            # Parse filters
            fecha_inicio = filters.get('fecha_inicio') if filters else None
            fecha_fin = filters.get('fecha_fin') if filters else None
            id_proveedor = filters.get('id_proveedor') if filters else None
            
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
            
            ingresos = self.repository.get_all_ingresos(fecha_inicio, fecha_fin, id_proveedor)
            
            return {
                'success': True, 
                'ingresos': ingresos,
                'total_registros': len(ingresos)
            }
            
        except Exception as e:
            print(f"Error in get_all_ingresos service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_ingreso_by_id(self, ingreso_id):
        """Get specific income movement by ID"""
        try:
            # Validate ID
            if not ingreso_id or not isinstance(ingreso_id, int) or ingreso_id <= 0:
                return {'success': False, 'message': 'ID de ingreso inválido'}
            
            ingreso = self.repository.get_ingreso_by_id(ingreso_id)
            
            if not ingreso:
                return {'success': False, 'message': 'Ingreso no encontrado'}
            
            return {'success': True, 'ingreso': ingreso}
            
        except Exception as e:
            print(f"Error in get_ingreso_by_id service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def create_ingreso(self, ingreso_data, user_id=None):
        """Create new income movement"""
        try:
            print(f"DEBUG - Service received ingreso data: {ingreso_data}")
            
            # Set the user who is registering the movement
            if user_id:
                ingreso_data['id_usuario_registra'] = user_id
            
            # Validate data
            validation_errors = self._validate_ingreso_data(ingreso_data)
            if validation_errors:
                return {
                    'success': False, 
                    'message': 'Errores de validación',
                    'errors': validation_errors
                }
            
            # Additional business validations
            business_validation = self._validate_business_rules(ingreso_data)
            if not business_validation['success']:
                return business_validation
            
            # Try to create using stored procedure first
            movement_id = self.repository.create_ingreso_with_stored_procedure(ingreso_data)
            
            # If SP fails, try manual creation as fallback
            if not movement_id:
                print("DEBUG - SP creation failed, trying manual creation")
                movement_id = self.repository.create_ingreso_manual(ingreso_data)
            
            if movement_id:
                return {
                    'success': True, 
                    'message': 'Ingreso creado exitosamente',
                    'ingreso_id': movement_id
                }
            else:
                return {'success': False, 'message': 'Error al crear el ingreso'}
                
        except Exception as e:
            print(f"ERROR in create_ingreso service: {str(e)}")
            import traceback
            traceback.print_exc()
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_ingresos_summary(self, filters=None):
        """Get income summary statistics"""
        try:
            fecha_inicio = filters.get('fecha_inicio') if filters else None
            fecha_fin = filters.get('fecha_fin') if filters else None
            
            # Get summary by period
            period_summary = self.repository.get_ingresos_summary_by_period(fecha_inicio, fecha_fin)
            
            # Get summary by provider
            provider_summary = self.repository.get_ingresos_by_proveedor(fecha_inicio, fecha_fin)
            
            # Get recent movements
            recent_ingresos = self.repository.get_recent_ingresos(5)
            
            return {
                'success': True,
                'resumen': {
                    'por_periodo': period_summary,
                    'por_proveedor': provider_summary,
                    'ingresos_recientes': recent_ingresos
                }
            }
            
        except Exception as e:
            print(f"Error in get_ingresos_summary service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def get_dashboard_data(self):
        """Get dashboard data for ingresos"""
        try:
            # Get recent ingresos
            recent_ingresos = self.repository.get_recent_ingresos(10)
            
            # Calculate basic statistics
            today = date.today()
            this_month_start = today.replace(day=1).strftime('%Y-%m-%d')
            today_str = today.strftime('%Y-%m-%d')
            
            # This month summary
            month_summary = self.repository.get_ingresos_summary_by_period(this_month_start, today_str)
            
            # Top providers this month
            top_providers = self.repository.get_ingresos_by_proveedor(this_month_start, today_str)
            
            # Calculate totals
            total_ingresos_mes = sum([item.get('total_ingresos', 0) for item in month_summary])
            total_materiales_mes = sum([item.get('total_materiales_diferentes', 0) for item in month_summary])
            
            return {
                'success': True,
                'dashboard': {
                    'ingresos_recientes': recent_ingresos,
                    'estadisticas_mes': {
                        'total_ingresos': total_ingresos_mes,
                        'total_materiales_diferentes': total_materiales_mes,
                        'proveedores_activos': len(top_providers)
                    },
                    'top_proveedores': top_providers[:5]  # Top 5 providers
                }
            }
            
        except Exception as e:
            print(f"Error in get_dashboard_data service: {e}")
            return {'success': False, 'message': 'Error interno del servidor'}
    
    def _validate_ingreso_data(self, ingreso_data):
        """Private method to validate income data"""
        errors = []
        
        # Basic required fields validation
        required_fields = {
            'id_proveedor': 'Proveedor es requerido',
            'id_almacen_destino': 'Almacén destino es requerido',
            'materiales': 'Debe incluir al menos un material'
        }
        
        for field, message in required_fields.items():
            if not ingreso_data.get(field):
                errors.append(message)
        
        # Validate provider ID
        if ingreso_data.get('id_proveedor'):
            if not isinstance(ingreso_data['id_proveedor'], int) or ingreso_data['id_proveedor'] <= 0:
                errors.append('ID de proveedor debe ser un número positivo')
        
        # Validate warehouse ID
        if ingreso_data.get('id_almacen_destino'):
            if not isinstance(ingreso_data['id_almacen_destino'], int) or ingreso_data['id_almacen_destino'] <= 0:
                errors.append('ID de almacén debe ser un número positivo')
        
        # Validate materials
        materiales = ingreso_data.get('materiales', [])
        if isinstance(materiales, list):
            if len(materiales) == 0:
                errors.append('Debe incluir al menos un material')
            else:
                for i, material in enumerate(materiales):
                    material_errors = self._validate_material_data(material, i + 1)
                    errors.extend(material_errors)
        else:
            errors.append('Materiales debe ser una lista')
        
        # Validate comment length if provided
        if ingreso_data.get('comentario') and len(ingreso_data['comentario']) > 500:
            errors.append('Comentario no puede exceder 500 caracteres')
        
        return errors
    
    def _validate_material_data(self, material, position):
        """Private method to validate individual material data"""
        errors = []
        prefix = f"Material {position}: "
        
        # Check required fields
        if not material.get('id_material'):
            errors.append(f"{prefix}ID de material es requerido")
        elif not isinstance(material['id_material'], int) or material['id_material'] <= 0:
            errors.append(f"{prefix}ID de material debe ser un número positivo")
        
        if not material.get('cantidad'):
            errors.append(f"{prefix}Cantidad es requerida")
        else:
            try:
                cantidad = float(material['cantidad'])
                if cantidad <= 0:
                    errors.append(f"{prefix}Cantidad debe ser mayor a 0")
                elif cantidad > 999999.99:
                    errors.append(f"{prefix}Cantidad no puede exceder 999,999.99")
            except (ValueError, TypeError):
                errors.append(f"{prefix}Cantidad debe ser un número válido")
        
        return errors
    
    def _validate_business_rules(self, ingreso_data):
        """Private method to validate business rules"""
        try:
            # Here you can add specific business validations
            # For example: check if supplier exists, warehouse exists, materials exist
            
            # Validate that we don't have duplicate materials in the same movement
            materiales = ingreso_data.get('materiales', [])
            material_ids = [mat.get('id_material') for mat in materiales if mat.get('id_material')]
            
            if len(material_ids) != len(set(material_ids)):
                return {
                    'success': False, 
                    'message': 'No se pueden incluir materiales duplicados en el mismo ingreso'
                }
            
            # TODO: Add more business validations as needed:
            # - Check if supplier is active
            # - Check if warehouse is active  
            # - Check if materials exist and are active
            # - Check user permissions for the specific warehouse
            
            return {'success': True}
            
        except Exception as e:
            print(f"Error in business validation: {e}")
            return {'success': False, 'message': 'Error en validación de reglas de negocio'}
    
    def export_ingresos_to_csv(self, filters=None):
        """Export incomes to CSV format"""
        try:
            result = self.get_all_ingresos(filters)
            
            if not result['success']:
                return result
            
            ingresos = result['ingresos']
            
            # Prepare CSV data
            csv_data = []
            headers = [
                'ID Movimiento', 'Fecha', 'Proveedor', 'Almacén Destino', 
                'Usuario Registra', 'Total Materiales', 'Comentario'
            ]
            csv_data.append(headers)
            
            for ingreso in ingresos:
                row = [
                    ingreso.get('id_movimiento', ''),
                    ingreso.get('fecha', ''),
                    ingreso.get('nombre_proveedor', ''),
                    ingreso.get('almacen_destino', ''),
                    ingreso.get('usuario_registra', ''),
                    ingreso.get('total_materiales', ''),
                    ingreso.get('comentario', '')
                ]
                csv_data.append(row)
            
            return {
                'success': True,
                'csv_data': csv_data,
                'filename': f"ingresos_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
            }
            
        except Exception as e:
            print(f"Error in export_ingresos_to_csv: {e}")
            return {'success': False, 'message': 'Error al exportar datos'}
