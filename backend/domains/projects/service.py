from backend.domains.projects.repository import ProjectsRepository
from backend.shared.validators import Validators

class ProjectsService:
    """Projects domain service layer"""
    
    def __init__(self):
        self.repository = ProjectsRepository()
    
    def get_all_projects(self, include_inactive=False):
        """Get all projects"""
        projects = self.repository.get_all_projects(not include_inactive)
        return {'success': True, 'projects': projects}
    
    def get_project_by_id(self, project_id):
        """Get project by ID"""
        project = self.repository.get_project_by_id(project_id)
        if not project:
            return {'success': False, 'message': 'Project not found'}
        
        return {'success': True, 'project': project}
    
    def create_project(self, project_data):
        """Create new project"""
        # Validate required fields
        required_fields = ['code', 'name']
        errors = Validators.validate_required_fields(project_data, required_fields)
        
        # Validate code format
        if 'code' in project_data and not Validators.validate_code_format(project_data['code']):
            errors.append('Code must be alphanumeric and max 20 characters')
        
        # Validate dates
        if 'start_date' in project_data and project_data['start_date']:
            if not Validators.validate_date(project_data['start_date']):
                errors.append('Invalid start date format (YYYY-MM-DD)')
        
        if 'end_date' in project_data and project_data['end_date']:
            if not Validators.validate_date(project_data['end_date']):
                errors.append('Invalid end date format (YYYY-MM-DD)')
        
        # Validate budget
        if 'budget' in project_data and project_data['budget'] is not None:
            if not Validators.validate_positive_number(project_data['budget']) and project_data['budget'] != 0:
                errors.append('Budget must be a positive number')
        
        # Validate status
        if 'status' in project_data:
            valid_statuses = ['planning', 'active', 'suspended', 'completed']
            if project_data['status'] not in valid_statuses:
                errors.append('Invalid status')
        
        if errors:
            return {'success': False, 'errors': errors}
        
        # Check if code exists
        if self.repository.code_exists(project_data['code'].upper()):
            return {'success': False, 'message': 'Project code already exists'}
        
        # Normalize code to uppercase
        project_data['code'] = project_data['code'].upper()
        
        # Create project
        result = self.repository.create_project(project_data)
        if result:
            return {'success': True, 'message': 'Project created successfully'}
        else:
            return {'success': False, 'message': 'Failed to create project'}
    
    def update_project(self, project_id, project_data):
        """Update project"""
        # Check if project exists
        existing_project = self.repository.get_project_by_id(project_id)
        if not existing_project:
            return {'success': False, 'message': 'Project not found'}
        
        # Validate code format if provided
        if 'code' in project_data and not Validators.validate_code_format(project_data['code']):
            return {'success': False, 'message': 'Code must be alphanumeric and max 20 characters'}
        
        # Validate dates
        if 'start_date' in project_data and project_data['start_date']:
            if not Validators.validate_date(project_data['start_date']):
                return {'success': False, 'message': 'Invalid start date format (YYYY-MM-DD)'}
        
        if 'end_date' in project_data and project_data['end_date']:
            if not Validators.validate_date(project_data['end_date']):
                return {'success': False, 'message': 'Invalid end date format (YYYY-MM-DD)'}
        
        # Validate budget
        if 'budget' in project_data and project_data['budget'] is not None:
            if not Validators.validate_positive_number(project_data['budget']) and project_data['budget'] != 0:
                return {'success': False, 'message': 'Budget must be a positive number'}
        
        # Validate status
        if 'status' in project_data:
            valid_statuses = ['planning', 'active', 'suspended', 'completed']
            if project_data['status'] not in valid_statuses:
                return {'success': False, 'message': 'Invalid status'}
        
        # Check if code exists (excluding current project)
        if 'code' in project_data:
            project_data['code'] = project_data['code'].upper()
            if self.repository.code_exists(project_data['code'], project_id):
                return {'success': False, 'message': 'Project code already exists'}
        
        # Update project
        result = self.repository.update_project(project_id, project_data)
        if result:
            return {'success': True, 'message': 'Project updated successfully'}
        else:
            return {'success': False, 'message': 'Failed to update project'}
    
    def delete_project(self, project_id):
        """Delete project (soft delete)"""
        # Check if project exists
        existing_project = self.repository.get_project_by_id(project_id)
        if not existing_project:
            return {'success': False, 'message': 'Project not found'}
        
        # TODO: Check if project has material movements before deleting
        
        result = self.repository.delete_project(project_id)
        if result:
            return {'success': True, 'message': 'Project deleted successfully'}
        else:
            return {'success': False, 'message': 'Failed to delete project'}
