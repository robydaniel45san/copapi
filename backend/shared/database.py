import mysql.connector
from mysql.connector import Error, pooling
import os
from dotenv import load_dotenv
import logging

# Configurar logger
db_logger = logging.getLogger(__name__)

class DatabaseConfig:
    """Optimized database configuration and connection management"""
    
    def __init__(self):
        load_dotenv()
        self.host = os.getenv('DB_HOST', '127.0.0.1')
        self.port = int(os.getenv('DB_PORT', 3306))
        self.database = os.getenv('DB_NAME', 'copapi_db_final_v5')
        self.user = os.getenv('DB_USER', 'root')
        self.password = os.getenv('DB_PASSWORD', '')
        self.charset = 'utf8mb4'
        self.autocommit = True
        
        # Connection pool configuration for better performance
        self.pool_name = 'copapi_pool'
        self.pool_size = 5
        self.pool_reset_session = True
        
        # Initialize connection pool
        self.connection_pool = None
        self._initialize_pool()
    
    def _initialize_pool(self):
        """Initialize the connection pool"""
        try:
            # Configuración específica para MariaDB
            self.connection_pool = mysql.connector.pooling.MySQLConnectionPool(
                pool_name=self.pool_name,
                pool_size=self.pool_size,
                pool_reset_session=self.pool_reset_session,
                host=self.host,
                port=self.port,
                database=self.database,
                user=self.user,
                password=self.password,
                charset=self.charset,
                autocommit=self.autocommit,
                # Configuraciones específicas para MariaDB
                use_pure=True,  # Usar el conector Python puro
                auth_plugin='mysql_native_password'  # Método de autenticación
            )
            db_logger.info("Connection pool created successfully")
        except Error as e:
            db_logger.error(f"Error creating connection pool: {e}")
            # Intentar conectar sin pool como respaldo
            try:
                self.connection_pool = None
                db_logger.warning("Falling back to single connection mode")
            except Exception as e2:
                db_logger.error(f"Fallback connection failed: {e2}")
                raise
    
    def get_connection(self):
        """Get a connection from the pool"""
        try:
            if not self.connection_pool:
                self._initialize_pool()
            return self.connection_pool.get_connection()
        except Error as e:
            db_logger.error(f"Error getting connection from pool: {e}")
            raise
    
    def fetch_one(self, query, params=None):
        """Execute a SELECT query and return one row"""
        connection = None
        cursor = None
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute(query, params or ())
            return cursor.fetchone()
        except Error as e:
            db_logger.error(f"Error executing query: {query}\nParams: {params}\nError: {e}")
            raise
        finally:
            if cursor:
                cursor.close()
            if connection and connection.is_connected():
                connection.close()
    
    def fetch_all(self, query, params=None):
        """Execute a SELECT query and return all rows"""
        connection = None
        cursor = None
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.execute(query, params or ())
            return cursor.fetchall()
        except Error as e:
            db_logger.error(f"Error executing query: {query}\nParams: {params}\nError: {e}")
            raise
        finally:
            if cursor:
                cursor.close()
            if connection and connection.is_connected():
                connection.close()
    
    def execute(self, query, params=None, return_id=False):
        """Execute an INSERT, UPDATE, or DELETE query"""
        connection = None
        cursor = None
        try:
            connection = self.get_connection()
            cursor = connection.cursor()
            cursor.execute(query, params or ())
            
            if return_id:
                return cursor.lastrowid
                
            return cursor.rowcount
        except Error as e:
            db_logger.error(f"Error executing query: {query}\nParams: {params}\nError: {e}")
            connection.rollback()
            raise
        finally:
            if cursor:
                cursor.close()
            if connection and connection.is_connected():
                connection.close()
    
    def call_procedure(self, procedure_name, params=None):
        """Call a stored procedure"""
        connection = None
        cursor = None
        try:
            connection = self.get_connection()
            cursor = connection.cursor(dictionary=True)
            cursor.callproc(procedure_name, params or ())
            
            # Get results if any
            results = []
            for result in cursor.stored_results():
                results.extend(result.fetchall())
            
            return results
        except Error as e:
            db_logger.error(f"Error calling procedure: {procedure_name}\nParams: {params}\nError: {e}")
            if connection:
                connection.rollback()
            raise
        finally:
            if cursor:
                cursor.close()
            if connection and connection.is_connected():
                connection.close()

# Global database instance
db = DatabaseConfig()

def get_db_connection():
    """Get a database connection for use in repositories"""
    try:
        if db.connection_pool is None:
            # Si el pool no está disponible, crear una conexión directa
            return mysql.connector.connect(
                host=db.host,
                port=db.port,
                database=db.database,
                user=db.user,
                password=db.password,
                charset=db.charset,
                autocommit=db.autocommit,
                use_pure=True,
                auth_plugin='mysql_native_password'
            )
        return db.get_connection()
    except Error as e:
        db_logger.error(f"Error getting database connection: {e}")
        raise
