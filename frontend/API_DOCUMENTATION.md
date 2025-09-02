# COPAPI Backend Endpoints Documentation

## Authentication Domain

### POST /api/auth/login
- **Description**: User login endpoint
- **Request Body**:
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Success Response**:
  ```json
  {
    "success": true,
    "message": "Inicio de sesión exitoso",
    "user": {
      "id": "number",
      "username": "string",
      "role": "string"
    }
  }
  ```
- **Error Responses**:
  - 400: Missing credentials
  - 401: Invalid credentials
  - 500: Internal server error

### POST /api/auth/register
- **Description**: Register new user (admin only)
- **Authorization**: Requires admin role
- **Request Body**:
  ```json
  {
    "username": "string",
    "password": "string",
    "role": "string",
    "nombre_completo": "string"
  }
  ```
- **Success Response**: 201 Created
- **Error Responses**:
  - 400: Validation errors
  - 401: Unauthorized
  - 403: Forbidden (not admin)

### GET /api/auth/profile
- **Description**: Get current user profile
- **Authorization**: Requires authentication
- **Success Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "number",
      "username": "string",
      "role": "string"
    }
  }
  ```

### PUT /api/auth/profile
- **Description**: Update current user profile
- **Authorization**: Requires authentication
- **Request Body**:
  ```json
  {
    "nombre_completo": "string",
    "email": "string"
  }
  ```

### POST /api/auth/change-password
- **Description**: Change user password
- **Authorization**: Requires authentication
- **Request Body**:
  ```json
  {
    "current_password": "string",
    "new_password": "string"
  }
  ```

### GET /api/auth/users
- **Description**: Get all users (admin only)
- **Authorization**: Requires admin role
- **Success Response**: Array of user objects

### GET /api/auth/me
- **Description**: Get current user info
- **Authorization**: Requires authentication
- **Success Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "number",
      "username": "string",
      "role": "string",
      "nombre_completo": "string"
    }
  }
  ```

### POST /api/auth/validate-token
- **Description**: Validate current token
- **Authorization**: Requires authentication
- **Success Response**:
  ```json
  {
    "valid": true,
    "user": {
      "id": "number",
      "username": "string",
      "role": "string"
    }
  }
  ```

## Materials Domain

### GET /api/materials
- **Description**: Get all materials
- **Query Parameters**:
  - `include_inactive` (boolean): Include inactive materials
- **Success Response**: Array of material objects

### GET /api/materials/:id
- **Description**: Get material by ID
- **Success Response**: Material object

### POST /api/materials
- **Description**: Create new material
- **Authorization**: Admin or Warehouse Manager
- **Request Body**: Material data
- **Success Response**: 201 Created

### PUT /api/materials/:id
- **Description**: Update material
- **Authorization**: Admin or Warehouse Manager
- **Request Body**: Updated material data

### DELETE /api/materials/:id
- **Description**: Delete material
- **Authorization**: Admin only

### GET /api/materials/stock
- **Description**: Get materials with stock information
- **Success Response**: Array of materials with stock data

### GET /api/materials/low-stock
- **Description**: Get materials with low stock
- **Success Response**: Array of low stock materials

## Projects Domain

### GET /api/projects
- **Description**: Get all projects
- **Query Parameters**:
  - `include_inactive` (boolean): Include inactive projects
- **Success Response**: Array of project objects

### GET /api/projects/:id
- **Description**: Get project by ID
- **Success Response**: Project object

### POST /api/projects
- **Description**: Create new project
- **Authorization**: Admin or Project Manager
- **Request Body**: Project data
- **Success Response**: 201 Created

### PUT /api/projects/:id
- **Description**: Update project
- **Authorization**: Admin or Project Manager
- **Request Body**: Updated project data

### DELETE /api/projects/:id
- **Description**: Delete project
- **Authorization**: Admin only

## Inventory Domain

### POST /api/inventory/ingress
- **Description**: Create material ingress
- **Authorization**: Admin or Warehouse Manager
- **Request Body**: Ingress data
- **Success Response**:
  ```json
  {
    "message": "Ingreso registrado exitosamente",
    "ingress_number": "string"
  }
  ```

### POST /api/inventory/egress
- **Description**: Create material egress
- **Authorization**: Admin or Warehouse Manager
- **Request Body**: Egress data
- **Success Response**:
  ```json
  {
    "message": "Egreso registrado exitosamente",
    "egress_number": "string"
  }
  ```

### GET /api/inventory/ingress
- **Description**: Get material ingress list
- **Query Parameters**:
  - `material_id`, `date_from`, `date_to`
- **Success Response**: Array of ingress records

### GET /api/inventory/egress
- **Description**: Get material egress list
- **Query Parameters**:
  - `material_id`, `project_id`, `date_from`, `date_to`
- **Success Response**: Array of egress records

### GET /api/inventory/stock
- **Description**: Get current stock for all materials
- **Success Response**: Array of stock objects with:
  ```json
  {
    "material_id": "number",
    "material_name": "string",
    "material_code": "string",
    "current_stock": "number",
    "minimum_stock": "number",
    "unit": "string",
    "warehouse": "string"
  }
  ```

### GET /api/inventory/stock/:material_id
- **Description**: Get current stock for a specific material
- **Success Response**: Stock information

## Reports Domain

### GET /api/reports/inventory-summary
- **Description**: Get current inventory summary report
- **Success Response**: Inventory summary data

### GET /api/reports/movements
- **Description**: Get materials movements report
- **Query Parameters**:
  - `start_date`, `end_date`, `material_id`, `movement_type`
- **Success Response**: Movement records

### GET /api/reports/project-materials
- **Description**: Get materials assigned to projects report
- **Query Parameters**:
  - `project_id`
- **Success Response**: Project materials data

### GET /api/reports/low-stock
- **Description**: Get low stock materials report
- **Success Response**: Low stock materials data

### GET /api/reports/monthly-summary
- **Description**: Get monthly movements summary report
- **Query Parameters**:
  - `year`, `month`
- **Success Response**: Monthly summary data

### GET /api/reports/supplier-performance
- **Description**: Get supplier performance report
- **Query Parameters**:
  - `start_date`, `end_date`
- **Success Response**: Supplier performance data

### POST /api/reports/export/:report_type
- **Description**: Export report data to JSON format
- **Authorization**: Admin, Warehouse Manager, or Project Manager
- **Request Body**:
  ```json
  {
    "filters": {
      "key": "value"
    }
  }
  ```
- **Success Response**: Exported report data

### GET /api/reports/dashboard
- **Description**: Get dashboard summary data
- **Success Response**:
  ```json
  {
    "inventory_summary": {},
    "low_stock_alert": {},
    "monthly_summary": {},
    "last_updated": "datetime"
  }