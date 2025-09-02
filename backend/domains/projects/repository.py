from backend.config.database import db

class ProjectsRepository:
    """Projects repository layer - aligned with Spanish database schema"""
    
    def get_all_projects(self, active_only=True):
        """Get all projects from the Proyectos table"""
        query = """
            SELECT p.id_proyecto, p.nombre_proyecto, p.tipo_proyecto, 
                p.id_barrio, b.nombre as nombre_barrio
            FROM Proyectos p
            LEFT JOIN Barrios b ON p.id_barrio = b.id_barrio
            ORDER BY p.nombre_proyecto
            """
        return db.execute_query(query)
    
    def get_project_by_id(self, project_id):
        """Get a single project by its ID"""
        query = """
            SELECT p.id_proyecto, p.nombre_proyecto, p.tipo_proyecto, 
                p.id_barrio, b.nombre as nombre_barrio
            FROM Proyectos p
            LEFT JOIN Barrios b ON p.id_barrio = b.id_barrio
            WHERE p.id_proyecto = %s
            """
        result = db.execute_query(query, (project_id,))
        return result[0] if result else None

    def create_project(self, project_data):
        """Create a new project"""
        query = """
        INSERT INTO Proyectos (nombre_proyecto, tipo_proyecto, id_barrio)
        VALUES (%s, %s, %s)
        """
        params = (
            project_data['nombre_proyecto'],
            project_data['tipo_proyecto'],
            project_data['id_barrio']
        )
        return db.execute_query(query, params, commit=True)

    def update_project(self, project_id, project_data):
        """Update an existing project"""
        query = """
        UPDATE Proyectos SET
            nombre_proyecto = %s,
            tipo_proyecto = %s,
            id_barrio = %s
        WHERE id_proyecto = %s
        """
        params = (
            project_data.get('nombre_proyecto'),
            project_data.get('tipo_proyecto'),
            project_data.get('id_barrio'),
            project_id
        )
        return db.execute_query(query, params, commit=True)

    def delete_project(self, project_id):
        """Delete a project (hard delete since no status field)"""
        # Check if project has material requests
        check_query = "SELECT COUNT(*) as count FROM Solicitudesmateriales WHERE id_proyecto = %s"
        result = db.execute_query(check_query, (project_id,))
        if result and result[0]['count'] > 0:
            return False  # Cannot delete project with material requests
        
        query = "DELETE FROM Proyectos WHERE id_proyecto = %s"
        return db.execute_query(query, (project_id,), commit=True)

    def name_exists(self, name, exclude_id=None):
        """Check if a project name already exists"""
        query = "SELECT COUNT(*) as count FROM Proyectos WHERE nombre_proyecto = %s"
        params = [name]
        
        if exclude_id:
            query += " AND id_proyecto != %s"
            params.append(exclude_id)
        
        result = db.execute_query(query, params)
        return result[0]['count'] > 0 if result else False
    
    def get_all_barrios(self):
        """Get all neighborhoods for project assignment"""
        query = "SELECT id_barrio, nombre_barrio FROM Barrios ORDER BY nombre_barrio"
        return db.execute_query(query)
    
    def create_barrio(self, nombre_barrio):
        """Create a new neighborhood"""
        query = "INSERT INTO Barrios (nombre_barrio) VALUES (%s)"
        return db.execute_query(query, (nombre_barrio,), commit=True)