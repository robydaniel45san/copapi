import os
from pathlib import Path
from dotenv import load_dotenv
import mysql.connector
from mysql.connector import Error

load_dotenv()  # asegúrate de que .env esté en el cwd o pásale la ruta

class DatabaseConfig:
    def __init__(self):
        # Usa default si la env está vacía ("")
        self.host = os.getenv('DB_HOST') or '127.0.0.1'
        self.port = int(os.getenv('DB_PORT') or 3306)
        self.database = os.getenv('DB_NAME') or 'coopapi_db_final_v4'
        self.user = os.getenv('DB_USER') or 'user'
        self.password = os.getenv('DB_PASSWORD') or 'password'

        socket_env = os.getenv('DB_SOCKET') or f"{Path.home()}/mysql.sock"
        self.use_socket = (os.getenv('DB_USE_SOCKET') or '0') in ('1', 'true', 'yes')
        self.unix_socket = socket_env

        self.charset = 'utf8mb4'
        self.autocommit = True
        self.pool_name = 'copapi_pool'
        self.pool_size = int(os.getenv('DB_POOL_SIZE') or 5)
        self.pool_reset_session = True

    def _connect_kwargs(self):
        kw = dict(
            user=self.user,
            password=self.password,
            database=self.database,
            autocommit=self.autocommit,
            pool_name=self.pool_name,
            pool_size=self.pool_size,
            pool_reset_session=self.pool_reset_session,
            use_unicode=True,
            connect_timeout=10,
        )
        if self.use_socket:
            # Solo socket
            kw['unix_socket'] = self.unix_socket
        else:
            # Solo TCP
            kw['host'] = self.host
            kw['port'] = self.port
        return kw

    def get_connection(self):
        try:
            return mysql.connector.connect(**self._connect_kwargs())
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            return None

    def execute_query(self, query, params=None):
        conn = cur = None
        try:
            conn = self.get_connection()
            if not conn:
                return None
            cur = conn.cursor(dictionary=True, buffered=True)
            cur.execute(query, params or ())
            if query.lstrip().upper().startswith('SELECT'):
                return cur.fetchall()
            conn.commit()
            return cur.rowcount
        except Error as e:
            print(f"DATABASE ERROR: {e}")
            if conn:
                conn.rollback()
            return None
        finally:
            if cur: cur.close()
            if conn: conn.close()

db = DatabaseConfig()

def get_db_connection():
    return db.get_connection()
