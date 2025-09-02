from datetime import datetime
import re

class Validators:
    """Common validation functions"""
    
    @staticmethod
    def validate_required_fields(data, required_fields):
        """Validate that all required fields are present and not empty"""
        errors = []
        for field in required_fields:
            if field not in data or not data[field] or str(data[field]).strip() == '':
                errors.append(f"Field '{field}' is required")
        return errors
    
    @staticmethod
    def validate_email(email):
        """Validate email format"""
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None
    
    @staticmethod
    def validate_phone(phone):
        """Validate phone number format"""
        pattern = r'^[\d\-\+\(\)\s]+$'
        return re.match(pattern, phone) is not None and len(phone.replace(' ', '').replace('-', '').replace('(', '').replace(')', '').replace('+', '')) >= 7
    
    @staticmethod
    def validate_positive_number(value):
        """Validate that a value is a positive number"""
        try:
            num = float(value)
            return num > 0
        except (ValueError, TypeError):
            return False
    
    @staticmethod
    def validate_date(date_str):
        """Validate date format (YYYY-MM-DD)"""
        try:
            datetime.strptime(date_str, '%Y-%m-%d')
            return True
        except ValueError:
            return False
    
    @staticmethod
    def validate_code_format(code):
        """Validate code format (alphanumeric, max 20 chars)"""
        pattern = r'^[A-Z0-9]{1,20}$'
        return re.match(pattern, code.upper()) is not None
    
    @staticmethod
    def validate_password_strength(password):
        """Validate password strength"""
        errors = []
        if len(password) < 8:
            errors.append("Password must be at least 8 characters long")
        if not re.search(r'[A-Z]', password):
            errors.append("Password must contain at least one uppercase letter")
        if not re.search(r'[a-z]', password):
            errors.append("Password must contain at least one lowercase letter")
        if not re.search(r'\d', password):
            errors.append("Password must contain at least one number")
        return errors
