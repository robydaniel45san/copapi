# COPAPI Backend API Documentation

## Overview
COPAPI is an inventory and logistics control system built with Flask and MySQL. This document provides comprehensive documentation for all API endpoints.

## Base URL
- **Development**: `http://localhost:8080`
- **Production**: `http://your-domain.com`

## Global Endpoints

### GET /api/health
- **Description**: System health check
- **Authentication**: None required
- **Success Response** (200):
  ```json
  {
    "status": "healthy",
    "message": "COPAPI Inventory System is running"
  }
  ```

### GET /api
- **Description**: API information and available endpoints
- **Authentication**: None required
- **Success Response** (200):
  ```json
  {
    "message": "COPAPI Inventory and Logistics Control System API",
    "version": "1.0.0",
    "endpoints": [
      "/api/auth/login",
      "/api/auth/register",
      "/api/materials",
      "/api/projects",
      "/api/inventory",
      "/api/reports"
    ]
  }
  ```

## Authentication System

### Authentication Flow
1. User sends credentials to `/api/auth/login`
2. Backend verifies against MySQL database
3. Returns user data and success response
4. Frontend stores session in localStorage
5. Subsequent requests include Bearer token in Authorization header

### Authentication Decorators
- `@login_required`: Requires valid authentication token
- `@role_required(['roles'])`: Requires specific user roles

### User Roles
1. **Administrador**: Full system access
2. **Jefe de Almacén**: Warehouse management, materials, inventory operations
3. **Encargado de Proyecto**: Project management

---

## Authentication Domain (`/api/auth`)

### POST /api/auth/login
- **Description**: User authentication with database verification
- **Authentication**: None required
- **Request Body**:
  ```json
  {
    "username": "jperez",
    "password": "password123"
  }
  ```
- **Validation**: Required fields: username, password
- **Success Response** (200):
  ```json
  {
    "success": true,
    "message": "Inicio de sesión exitoso",
    "user": {
      "id": 1,
      "username": "jperez",
      "nombre_completo": "Juan Pérez",
      "role": "Jefe de Almacén",
      "is_active": true
    }
  }
  ```
- **Error Responses**:
  - 400: `{"error": "Username and password are required"}`
  - 401: `{"success": false, "message": "Credenciales inválidas"}`
  - 500: `{"error": "Internal server error"}`

### POST /api/auth/logout
- **Description**: User logout
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "success": true,
    "message": "Sesión cerrada exitosamente"
  }
  ```

### POST /api/auth/register
- **Description**: Register new user (admin only)
- **Authentication**: @login_required, @role_required(['Administrador'])
- **Request Body**:
  ```json
  {
    "nombre_completo": "Ana Gómez",
    "username": "agomez",
    "password": "Password123",
    "id_rol": 2
  }
  ```
- **Validation**: Required fields: nombre_completo, username, password, id_rol
- **Success Response** (201):
  ```json
  {
    "success": true,
    "message": "Usuario creado exitosamente"
  }
  ```
- **Error Responses**:
  - 400: `{"success": false, "message": "Validation error message"}`
  - 401/403: Unauthorized/Forbidden

### GET /api/auth/profile
- **Description**: Get current user profile
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "success": true,
    "user": {
      "id": 1,
      "username": "jperez",
      "nombre_completo": "Juan Pérez",
      "role": "Jefe de Almacén",
      "is_active": true
    }
  }
  ```

### PUT /api/auth/profile
- **Description**: Update current user profile
- **Authentication**: @login_required
- **Request Body**:
  ```json
  {
    "nombre_completo": "Juan Pérez Updated",
    "id_rol": 2
  }
  ```
- **Success Response** (200):
  ```json
  {
    "success": true,
    "message": "Perfil actualizado exitosamente"
  }
  ```

### POST /api/auth/change-password
- **Description**: Change user password
- **Authentication**: @login_required
- **Request Body**:
  ```json
  {
    "current_password": "oldPassword123",
    "new_password": "newPassword123"
  }
  ```
- **Success Response** (200):
  ```json
  {
    "success": true,
    "message": "Contraseña actualizada exitosamente"
  }
  ```

### GET /api/auth/users
- **Description**: Get all users (admin only)
- **Authentication**: @login_required, @role_required(['Administrador'])
- **Success Response** (200):
  ```json
  {
    "success": true,
    "users": [
      {
        "id": 1,
        "username": "jperez",
        "nombre_completo": "Juan Pérez",
        "role": "Jefe de Almacén",
        "is_active": true
      }
    ]
  }
  ```

### GET /api/auth/me
- **Description**: Get current user info
- **Authentication**: @login_required
- **Success Response** (200): Same as /profile

### POST /api/auth/validate-token
- **Description**: Validate current authentication token
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "valid": true,
    "user": {
      "id": 1,
      "username": "jperez",
      "nombre_completo": "Juan Pérez",
      "role": "Jefe de Almacén"
    }
  }
  ```

---

## Materials Domain (`/api/materials`)

### GET /api/materials
- **Description**: Get all materials
- **Authentication**: @login_required
- **Query Parameters**:
  - `include_inactive` (boolean, optional): Include inactive materials (default: false)
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id_material": 1,
        "codigo": "CEM-001",
        "nombre_material": "Cemento Cola",
        "descripcion": "Cemento para construcción"
      }
    ]
  }
  ```

### GET /api/materials/:id
- **Description**: Get material by ID
- **Authentication**: @login_required
- **URL Parameters**: `id` (integer) - Material ID
- **Success Response** (200):
  ```json
  {
    "id_material": 1,
    "codigo": "CEM-001",
    "nombre_material": "Cemento Cola",
    "descripcion": "Cemento para construcción"
  }
  ```
- **Error Response** (404): `{"error": "Material not found"}`

### POST /api/materials
- **Description**: Create new material
- **Authentication**: @login_required, @role_required(['Administrador', 'Jefe de Almacén'])
- **Request Body**:
  ```json
  {
    "codigo": "MAT-001",
    "nombre_material": "Material Name",
    "descripcion": "Description (optional)"
  }
  ```
- **Validation**: 
  - Required: codigo, nombre_material
  - Code format: alphanumeric, max 20 characters
  - Code must be unique
- **Success Response** (201):
  ```json
  {
    "message": "Material created successfully"
  }
  ```
- **Error Responses**:
  - 400: `{"errors": ["Validation error messages"]}`
  - 400: `{"error": "Material code already exists"}`

### PUT /api/materials/:id
- **Description**: Update material
- **Authentication**: @login_required, @role_required(['Administrador', 'Jefe de Almacén'])
- **URL Parameters**: `id` (integer) - Material ID
- **Request Body**:
  ```json
  {
    "codigo": "MAT-001-UPDATED",
    "nombre_material": "Updated Material Name",
    "descripcion": "Updated description"
  }
  ```
- **Success Response** (200):
  ```json
  {
    "message": "Material updated successfully"
  }
  ```

### DELETE /api/materials/:id
- **Description**: Delete material (hard delete)
- **Authentication**: @login_required, @role_required(['Administrador'])
- **URL Parameters**: `id` (integer) - Material ID
- **Success Response** (200):
  ```json
  {
    "message": "Material deleted successfully"
  }
  ```
- **Error Response** (400): `{"error": "Cannot delete material with inventory or movements"}`

### GET /api/materials/stock
- **Description**: Get materials with current stock information
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  [
    {
      "id_material": 1,
      "codigo": "CEM-001",
      "nombre_material": "Cemento Cola",
      "descripcion": "Cemento para construcción",
      "stock_actual": 150
    }
  ]
  ```

### GET /api/materials/low-stock
- **Description**: Get materials with low stock (≤ 10 units)
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  [
    {
      "id_material": 1,
      "codigo": "CEM-001",
      "nombre_material": "Cemento Cola",
      "descripcion": "Cemento para construcción",
      "stock_actual": 5
    }
  ]
  ```

---

## Projects Domain (`/api/projects`)

### GET /api/projects
- **Description**: Get all projects
- **Authentication**: @login_required
- **Query Parameters**:
  - `include_inactive` (boolean, optional): Include inactive projects (default: false)
- **Success Response** (200):
  ```json
  {
    "data": [
      {
        "id_proyecto": 1,
        "nombre_proyecto": "Agua Potable UV-150",
        "tipo_proyecto": "Agua Potable",
        "id_barrio": 1,
        "nombre_barrio": "Pampa de la Isla"
      }
    ],
    "success": true
  }
  ```

### GET /api/projects/:id
- **Description**: Get project by ID
- **Authentication**: @login_required
- **URL Parameters**: `id` (integer) - Project ID
- **Success Response** (200):
  ```json
  {
    "id_proyecto": 1,
    "nombre_proyecto": "Agua Potable UV-150",
    "tipo_proyecto": "Agua Potable",
    "id_barrio": 1,
    "nombre_barrio": "Pampa de la Isla"
  }
  ```

### POST /api/projects
- **Description**: Create new project
- **Authentication**: @login_required, @role_required(['Administrador', 'Encargado de Proyecto'])
- **Request Body**:
  ```json
  {
    "nombre_proyecto": "New Water Project",
    "tipo_proyecto": "Agua Potable",
    "id_barrio": 1
  }
  ```
- **Validation**: Required fields: nombre_proyecto, tipo_proyecto, id_barrio
- **Success Response** (201):
  ```json
  {
    "message": "Project created successfully"
  }
  ```

### PUT /api/projects/:id
- **Description**: Update project
- **Authentication**: @login_required, @role_required(['Administrador', 'Encargado de Proyecto'])
- **URL Parameters**: `id` (integer) - Project ID
- **Request Body**:
  ```json
  {
    "nombre_proyecto": "Updated Project Name",
    "tipo_proyecto": "Agua Potable",
    "id_barrio": 2
  }
  ```
- **Success Response** (200):
  ```json
  {
    "message": "Project updated successfully"
  }
  ```

### DELETE /api/projects/:id
- **Description**: Delete project
- **Authentication**: @login_required, @role_required(['Administrador'])
- **URL Parameters**: `id` (integer) - Project ID
- **Success Response** (200):
  ```json
  {
    "message": "Project deleted successfully"
  }
  ```
- **Error Response** (400): `{"error": "Cannot delete project with material requests"}`

---

## Inventory Domain (`/api/inventory`)

### POST /api/inventory/ingress
- **Description**: Create material ingress (stock entry)
- **Authentication**: @login_required, @role_required(['Administrador', 'Jefe de Almacén'])
- **Request Body**:
  ```json
  {
    "material_id": 1,
    "id_almacen_destino": 1,
    "cantidad": 100,
    "id_usuario_registra": 1,
    "comentario": "Ingreso manual",
    "fecha": "2025-01-01T10:00:00"
  }
  ```
- **Validation**: Required fields: material_id, cantidad
- **Success Response** (201):
  ```json
  {
    "message": "Material ingress created successfully",
    "ingress_number": "ING-2025-0001"
  }
  ```

### POST /api/inventory/egress
- **Description**: Create material egress (stock exit)
- **Authentication**: @login_required, @role_required(['Administrador', 'Jefe de Almacén'])
- **Request Body**:
  ```json
  {
    "material_id": 1,
    "id_almacen_origen": 1,
    "cantidad": 50,
    "id_usuario_registra": 1,
    "id_proyecto": 1,
    "comentario": "Salida manual",
    "fecha": "2025-01-01T10:00:00"
  }
  ```
- **Validation**: Required fields: material_id, cantidad, id_proyecto
- **Success Response** (201):
  ```json
  {
    "message": "Material egress created successfully",
    "egress_number": "EGR-2025-0001"
  }
  ```

### GET /api/inventory/ingress
- **Description**: Get material ingress history
- **Authentication**: @login_required
- **Query Parameters**:
  - `material_id` (integer, optional): Filter by material
  - `date_from` (string, optional): Filter from date
  - `date_to` (string, optional): Filter to date
- **Success Response** (200):
  ```json
  [
    {
      "fecha": "2025-01-01T10:00:00",
      "nombre_material": "Cemento Cola",
      "cantidad": 100,
      "nombre_almacen": "Almacén Central"
    }
  ]
  ```

### GET /api/inventory/egress
- **Description**: Get material egress history
- **Authentication**: @login_required
- **Query Parameters**:
  - `material_id` (integer, optional): Filter by material
  - `project_id` (integer, optional): Filter by project
  - `date_from` (string, optional): Filter from date
  - `date_to` (string, optional): Filter to date
- **Success Response** (200):
  ```json
  [
    {
      "fecha": "2025-01-01T10:00:00",
      "nombre_material": "Cemento Cola",
      "cantidad": 50,
      "nombre_almacen": "Almacén Central"
    }
  ]
  ```

### GET /api/inventory/stock
- **Description**: Get current stock for all materials
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "material_id": 1,
        "material_name": "Cemento Cola",
        "material_code": "CEM-001",
        "current_stock": 150,
        "minimum_stock": 0,
        "unit": "un",
        "warehouse": "Almacén Central",
        "last_updated": "2025-01-01T10:00:00"
      }
    ]
  }
  ```

### GET /api/inventory/stock/:material_id
- **Description**: Get current stock for specific material
- **Authentication**: @login_required
- **URL Parameters**: `material_id` (integer) - Material ID
- **Success Response** (200):
  ```json
  {
    "stock_actual": 150,
    "ultima_actualizacion": "2025-01-01T10:00:00"
  }
  ```

---

## Reports Domain (`/api/reports`)

### GET /api/reports/inventory-summary
- **Description**: Get inventory summary report
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "codigo": "CEM-001",
        "nombre_material": "Cemento Cola",
        "descripcion": "Cemento para construcción",
        "stock_actual": 150
      }
    ]
  }
  ```

### GET /api/reports/movements
- **Description**: Get materials movements report
- **Authentication**: @login_required
- **Query Parameters**:
  - `start_date` (string, optional): Filter from date
  - `end_date` (string, optional): Filter to date
  - `material_id` (integer, optional): Filter by material
  - `movement_type` (string, optional): Filter by movement type
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "fecha": "2025-01-01T10:00:00",
        "cantidad": 100,
        "observaciones": "Ingreso manual",
        "codigo": "CEM-001",
        "nombre_material": "Cemento Cola",
        "usuario": "Juan Pérez",
        "tipo_movimiento": "Ingreso por Compra"
      }
    ]
  }
  ```

### GET /api/reports/project-materials
- **Description**: Get projects report
- **Authentication**: @login_required
- **Query Parameters**:
  - `project_id` (integer, optional): Filter by project
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id_proyecto": 1,
        "nombre_proyecto": "Agua Potable UV-150",
        "tipo_proyecto": "Agua Potable",
        "nombre_barrio": "Pampa de la Isla"
      }
    ]
  }
  ```

### GET /api/reports/low-stock
- **Description**: Get low stock materials report
- **Authentication**: @login_required
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "codigo": "CEM-001",
        "nombre_material": "Cemento Cola",
        "stock_actual": 5
      }
    ]
  }
  ```

### GET /api/reports/monthly-summary
- **Description**: Get monthly movements summary
- **Authentication**: @login_required
- **Query Parameters**:
  - `year` (integer, required): Year for report
  - `month` (integer, required): Month for report
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "fecha": "2025-01-01",
        "total_movimientos": 5,
        "total_ingresos": 300,
        "total_egresos": 150
      }
    ]
  }
  ```

### GET /api/reports/supplier-performance
- **Description**: Get supplier performance report
- **Authentication**: @login_required
- **Query Parameters**:
  - `start_date` (string, optional): Filter from date
  - `end_date` (string, optional): Filter to date
- **Success Response** (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "nombre_proveedor": "Ferretería El Constructor",
        "movimientos_totales": 10,
        "total_materiales": 1000
      }
    ]
  }
  ```

### POST /api/reports/export/:report_type
- **Description**: Export report data to JSON format
- **Authentication**: @login_required, @role_required(['Administrador', 'Jefe de Almacén', 'Encargado de Proyecto'])
- **URL Parameters**: `report_type` (string) - Type of report to export
- **Request Body**:
  ```json
  {
    "filters": {
      "start_date": "2025-01-01",
      "end_date": "2025-12-31"
    }
  }
  ```
- **Success Response** (200): Export data in JSON format

### GET /api/reports/dashboard
- **Description**: Get dashboard summary data
- **Authentication**: @login_required
- **Success Response** (200): Dashboard summary data

---

## Data Models

### Material
```json
{
  "id_material": "integer",
  "codigo": "string (unique, max 50 chars)",
  "nombre_material": "string (max 100 chars)",
  "descripcion": "text (optional)"
}
```

### Project
```json
{
  "id_proyecto": "integer",
  "nombre_proyecto": "string (max 150 chars)",
  "tipo_proyecto": "enum ('Agua Potable', 'Alcantarillado Sanitario')",
  "id_barrio": "integer (foreign key)",
  "nombre_barrio": "string (from join)"
}
```

### Movement
```json
{
  "id_movimiento": "integer",
  "tipo_movimiento": "enum ('Ingreso por Compra', 'Salida a Proyecto', 'Devolución de Proyecto', 'Ajuste Negativo', 'Transferencia')",
  "fecha": "datetime",
  "id_usuario_registra": "integer (foreign key)",
  "comentario": "text (optional)",
  "id_almacen_origen": "integer (foreign key, optional)",
  "id_almacen_destino": "integer (foreign key, optional)",
  "id_proyecto": "integer (foreign key, optional)"
}
```

### User
```json
{
  "id_usuario": "integer",
  "nombre_completo": "string (max 100 chars)",
  "login": "string (unique, max 50 chars)",
  "password_hash": "string (max 255 chars)",
  "fecha_caducidad_password": "date",
  "id_rol": "integer (foreign key)",
  "activo": "boolean (default true)"
}
```

---

## Error Handling

All endpoints return standardized error responses:

### Common Error Responses
- **400 Bad Request**: `{"error": "Error message"}` or `{"errors": ["error1", "error2"]}`
- **401 Unauthorized**: `{"error": "Unauthorized"}` or `{"success": false, "message": "Credenciales inválidas"}`
- **403 Forbidden**: `{"error": "Forbidden"}`
- **404 Not Found**: `{"error": "Resource not found"}`
- **500 Internal Server Error**: `{"error": "Internal server error"}`

### Validation Error Format
```json
{
  "success": false,
  "errors": [
    "Field is required",
    "Invalid format"
  ]
}
```

---

## Authentication & Security

### Token Authentication
- **Header**: `Authorization: Bearer <token>`
- **Token Type**: Development uses simple tokens
- **Token Storage**: Frontend stores in localStorage

### CORS Configuration
**Development Environment:**
- **Origins**: `*` (all origins allowed)
- **Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Headers**: Content-Type, Authorization

**Production Environment:**
- **Origins**: Specific frontend domains
- **Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Headers**: Content-Type, Authorization

### Security Features
- Role-based access control
- Input validation and sanitization
- SQL injection prevention
- CORS protection
- Request/response logging

---

## Database Schema Alignment

The API is fully aligned with the MySQL database schema defined in `database.sql`:

### Key Tables and Relationships
- **Usuarios** → **Roles** (user roles)
- **Materiales** (materials catalog)
- **Proyectos** → **Barrios** (projects and neighborhoods)
- **Almacenes** (warehouses)
- **Movimientos** → **DetalleMovimiento** (inventory movements)
- **Inventario** (current stock by warehouse and material)
- **SolicitudesMateriales** → **DetalleSolicitud** (material requests)
- **Bitacora** (audit trail)

### Movement Types
- `Ingreso por Compra`: Material purchase ingress
- `Salida a Proyecto`: Material exit to project
- `Devolución de Proyecto`: Material return from project
- `Ajuste Negativo`: Stock adjustment (loss/damage)
- `Transferencia`: Material transfer between warehouses

---

## Development Notes

### Running the Backend
```bash
cd backend
python app.py
```

### Database Setup
1. Ensure MySQL is running
2. Execute the `database.sql` script
3. Configure environment variables in `.env` file

### Environment Variables
- `DB_HOST`: Database host (default: 127.0.0.1)
- `DB_PORT`: Database port (default: 3306)
- `DB_NAME`: Database name (default: coopapi_db_final_v4)
- `DB_USER`: Database username (default: root)
- `DB_PASSWORD`: Database password
- `FLASK_ENV`: Environment (development/production)
- `FLASK_DEBUG`: Debug mode (true/false)

### Testing Endpoints
Use tools like Postman, curl, or the frontend application to test endpoints. For authenticated endpoints, include the Authorization header with a valid token.

### Logging
The application logs all requests and responses for debugging purposes. Logs are displayed in the console and include timestamps, HTTP methods, endpoints, and response status codes.