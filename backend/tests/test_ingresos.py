"""
Tests para el dominio de ingresos
Incluye tests unitarios para repository, service y routes
"""
import unittest
from unittest.mock import Mock, patch, MagicMock
import json
from datetime import datetime, date

# Mock the database connection before importing our modules
with patch('backend.shared.database.db'):
    from backend.domains.ingresos.repository import IngresosRepository
    from backend.domains.ingresos.service import IngresosService


class TestIngresosRepository(unittest.TestCase):
    """Tests for IngresosRepository"""
    
    def setUp(self):
        self.repository = IngresosRepository()
        self.mock_db = Mock()
    
    @patch('backend.shared.database.db')
    def test_get_all_ingresos_without_filters(self, mock_db):
        """Test getting all ingresos without filters"""
        # Mock data
        mock_db.fetch_all.return_value = [
            {
                'id_movimiento': 1,
                'fecha': '2025-01-01 10:00:00',
                'nombre_proveedor': 'Proveedor Test',
                'total_materiales': 5
            }
        ]
        
        result = self.repository.get_all_ingresos()
        
        self.assertIsInstance(result, list)
        mock_db.fetch_all.assert_called_once()
    
    @patch('backend.shared.database.db')
    def test_get_all_ingresos_with_filters(self, mock_db):
        """Test getting ingresos with date filters"""
        mock_db.fetch_all.return_value = []
        
        result = self.repository.get_all_ingresos(
            fecha_inicio='2025-01-01',
            fecha_fin='2025-01-31',
            id_proveedor=1
        )
        
        self.assertIsInstance(result, list)
        mock_db.fetch_all.assert_called_once()
        # Verify that parameters were passed
        call_args = mock_db.fetch_all.call_args
        self.assertIsNotNone(call_args[0][1])  # Parameters should not be None
    
    @patch('backend.shared.database.db')
    def test_get_ingreso_by_id_found(self, mock_db):
        """Test getting ingreso by ID when it exists"""
        mock_db.fetch_all.side_effect = [
            [{'id_movimiento': 1, 'fecha': '2025-01-01', 'nombre_proveedor': 'Test'}],
            [{'id_material': 1, 'nombre_material': 'Cemento', 'cantidad': 100}]
        ]
        
        result = self.repository.get_ingreso_by_id(1)
        
        self.assertIsNotNone(result)
        self.assertEqual(result['id_movimiento'], 1)
        self.assertIn('materiales', result)
    
    @patch('backend.shared.database.db')
    def test_get_ingreso_by_id_not_found(self, mock_db):
        """Test getting ingreso by ID when it doesn't exist"""
        mock_db.fetch_all.return_value = []
        
        result = self.repository.get_ingreso_by_id(999)
        
        self.assertIsNone(result)
    
    def test_validate_ingreso_data_valid(self):
        """Test validation with valid data"""
        valid_data = {
            'id_usuario_registra': 1,
            'id_proveedor': 1,
            'id_almacen_destino': 1,
            'materiales': [
                {'id_material': 1, 'cantidad': 100}
            ]
        }
        
        errors = self.repository.validate_ingreso_data(valid_data)
        self.assertEqual(len(errors), 0)
    
    def test_validate_ingreso_data_invalid(self):
        """Test validation with invalid data"""
        invalid_data = {
            'id_usuario_registra': None,
            'materiales': []
        }
        
        errors = self.repository.validate_ingreso_data(invalid_data)
        self.assertGreater(len(errors), 0)


class TestIngresosService(unittest.TestCase):
    """Tests for IngresosService"""
    
    def setUp(self):
        with patch('backend.domains.ingresos.service.IngresosRepository'):
            self.service = IngresosService()
            self.service.repository = Mock()
    
    def test_get_all_ingresos_success(self):
        """Test successful retrieval of all ingresos"""
        # Mock repository response
        self.service.repository.get_all_ingresos.return_value = [
            {'id_movimiento': 1, 'fecha': '2025-01-01'}
        ]
        
        result = self.service.get_all_ingresos()
        
        self.assertTrue(result['success'])
        self.assertIn('ingresos', result)
        self.assertEqual(result['total_registros'], 1)
    
    def test_get_all_ingresos_with_filters(self):
        """Test retrieval with date filters"""
        filters = {
            'fecha_inicio': '2025-01-01',
            'fecha_fin': '2025-01-31'
        }
        
        self.service.repository.get_all_ingresos.return_value = []
        
        result = self.service.get_all_ingresos(filters)
        
        self.assertTrue(result['success'])
        self.service.repository.get_all_ingresos.assert_called_once_with(
            '2025-01-01', '2025-01-31', None
        )
    
    def test_get_all_ingresos_invalid_date_format(self):
        """Test with invalid date format"""
        filters = {'fecha_inicio': 'invalid-date'}
        
        result = self.service.get_all_ingresos(filters)
        
        self.assertFalse(result['success'])
        self.assertIn('Formato de fecha', result['message'])
    
    def test_get_ingreso_by_id_success(self):
        """Test successful retrieval by ID"""
        self.service.repository.get_ingreso_by_id.return_value = {
            'id_movimiento': 1,
            'fecha': '2025-01-01'
        }
        
        result = self.service.get_ingreso_by_id(1)
        
        self.assertTrue(result['success'])
        self.assertIn('ingreso', result)
    
    def test_get_ingreso_by_id_not_found(self):
        """Test retrieval by ID when not found"""
        self.service.repository.get_ingreso_by_id.return_value = None
        
        result = self.service.get_ingreso_by_id(999)
        
        self.assertFalse(result['success'])
        self.assertEqual(result['message'], 'Ingreso no encontrado')
    
    def test_get_ingreso_by_id_invalid_id(self):
        """Test retrieval with invalid ID"""
        result = self.service.get_ingreso_by_id(-1)
        
        self.assertFalse(result['success'])
        self.assertIn('inválido', result['message'])
    
    def test_create_ingreso_success(self):
        """Test successful creation of ingreso"""
        ingreso_data = {
            'id_proveedor': 1,
            'id_almacen_destino': 1,
            'materiales': [
                {'id_material': 1, 'cantidad': 100}
            ]
        }
        
        # Mock successful creation
        self.service.repository.create_ingreso_with_stored_procedure.return_value = 123
        
        result = self.service.create_ingreso(ingreso_data, user_id=1)
        
        self.assertTrue(result['success'])
        self.assertEqual(result['ingreso_id'], 123)
    
    def test_create_ingreso_validation_error(self):
        """Test creation with validation errors"""
        invalid_data = {
            'materiales': []  # Empty materials list
        }
        
        result = self.service.create_ingreso(invalid_data, user_id=1)
        
        self.assertFalse(result['success'])
        self.assertIn('errors', result)
    
    def test_validate_business_rules_duplicate_materials(self):
        """Test business rule validation for duplicate materials"""
        ingreso_data = {
            'id_proveedor': 1,
            'id_almacen_destino': 1,
            'materiales': [
                {'id_material': 1, 'cantidad': 100},
                {'id_material': 1, 'cantidad': 50}  # Duplicate
            ]
        }
        
        result = self.service._validate_business_rules(ingreso_data)
        
        self.assertFalse(result['success'])
        self.assertIn('duplicados', result['message'])
    
    def test_validate_material_data_valid(self):
        """Test material data validation with valid data"""
        material = {'id_material': 1, 'cantidad': 100}
        
        errors = self.service._validate_material_data(material, 1)
        
        self.assertEqual(len(errors), 0)
    
    def test_validate_material_data_invalid(self):
        """Test material data validation with invalid data"""
        material = {'id_material': None, 'cantidad': -5}
        
        errors = self.service._validate_material_data(material, 1)
        
        self.assertGreater(len(errors), 0)


class TestIngresosRoutes(unittest.TestCase):
    """Tests for Ingresos API Routes"""
    
    def setUp(self):
        # We'll need to mock Flask app and test client for route testing
        # This is a basic structure - in a real implementation you'd need
        # proper Flask testing setup
        pass
    
    def test_health_check_endpoint_structure(self):
        """Test that health check endpoint has correct structure"""
        # This would test the actual endpoint in a real Flask test client
        # For now, we just verify the logic exists
        from backend.domains.ingresos.routes import health_check
        
        # The function should exist and be callable
        self.assertTrue(callable(health_check))


if __name__ == '__main__':
    # Run the tests
    unittest.main()
