from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS
import os
import logging
from dotenv import load_dotenv
import sys, os
sys.path.append(os.path.dirname(__file__))

# Load environment variables
load_dotenv()

# Import blueprints
from domains.auth.routes import auth_bp
from domains.materials.routes import materials_bp
from domains.projects.routes import projects_bp
from domains.inventory.routes import inventory_bp
from domains.reports.routes import reports_bp
from domains.dashboard.routes import dashboard_bp
from domains.ingresos.routes import ingresos_bp
from domains.salidas.routes import salidas_bp

def create_app():
    """Create Flask application"""
    app = Flask(__name__)
    
    # Configuración CORS para desarrollo
    if os.getenv('FLASK_ENV') == 'development':
        frontend_origins = ['*'] # Allow all origins in development
    else:
        frontend_origins = [
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            'http://localhost:5000',
            'http://127.0.0.1:5000',
            'http://localhost:5500',
            'http://127.0.0.1:5500',
            'https://8080-firebase-copapiv1-estable-1756860402898.cluster-r7kbxfo3fnev2vskbkhhphetq6.cloudworkstations.dev'
        ]
    
    CORS(app,
         resources={
             r"/api/*": {
                 "origins": "*",
                 "allow_headers": ["*"],
                 "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
             }
         })
    
    # Configure logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    logger = logging.getLogger(__name__)
    
    # Log all requests
    @app.before_request
    def log_request():
        if request.path != '/favicon.ico':  # Ignore favicon requests
            logger.info(f"[REQUEST] {request.method} {request.path} - Params: {request.args} - JSON: {request.get_json(silent=True)}")
    
    # Log all responses
    @app.after_request
    def after_request(response):
        """Add security headers and CORS support"""
        # CORS headers
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = '*'
            
        if request.path != '/favicon.ico':  # Ignore favicon requests
            logger.info(f"[RESPONSE] {request.method} {request.path} - Status: {response.status_code}")
        return response
    
    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(inventory_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(ingresos_bp)
    app.register_blueprint(salidas_bp)
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({'status': 'healthy', 'message': 'COPAPI Inventory System is running'})
    
    # Static files
    @app.route('/favicon.ico')
    def favicon():
        return send_from_directory(os.path.join(app.root_path, '..', 'frontend', 'web-pwd'), 'favicon.ico')
    
    @app.route('/css/<path:filename>')
    def css_files(filename):
        return send_from_directory(os.path.join(app.root_path, '..', 'frontend', 'web-pwd', 'css'), filename)
    
    @app.route('/js/<path:filename>')
    def js_files(filename):
        return send_from_directory(os.path.join(app.root_path, '..', 'frontend', 'web-pwd', 'js'), filename)
    
    @app.route('/')
    def index():
        return send_from_directory(os.path.join(app.root_path, '..', 'frontend', 'web-pwd'), 'index.html')
    
    # API info endpoint
    @app.route('/api')
    def api_info():
        return jsonify({
            'message': 'COPAPI Inventory and Logistics Control System API',
            'version': '1.0.0',
            'endpoints': [
                '/api/auth/login',
                '/api/auth/register',
                '/api/materials',
                '/api/projects',
                '/api/inventory',
                '/api/reports',
                '/api/ingresos',
                '/api/salidas'
            ]
        })
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    return app

if __name__ == '__main__':
    print("=== COPAPI Inventory System ===")
    print("Starting Flask development server...")
    print("Access the application at: http://localhost:5000")
    print("API documentation available at: http://localhost:5000/api")
    print("Press Ctrl+C to stop the server")
    print("=" * 40)

    app = create_app()
    app.run(
        host='0.0.0.0',
        port=5050,
        debug=True,
       
    )