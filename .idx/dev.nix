{ pkgs, ... }: {
  channel = "stable-24.05";

  # Paquetes disponibles en el entorno
  packages = [
    pkgs.python311
    pkgs.python311Packages.pip
    pkgs.mysql80
    # PHP con extensiones necesarias para MySQL (pdo_mysql, mysqli)
    (pkgs.php.withExtensions ({ enabled, all, ... }:
      enabled ++ [ all.pdo_mysql all.mysqli ]))
    pkgs.adminer
    pkgs.curl
    pkgs.unzip
    pkgs.sudo
  ];

  # Credenciales por defecto (cámbialas)
  env = {
    MYSQL_ROOT_PASSWORD = "root";
    MYSQL_DATABASE = "testdb";
    MYSQL_USER = "user";
    MYSQL_PASSWORD = "password";
  };

  idx = {
    extensions = [ 
      "ms-python.python"
      "bmewburn.vscode-intelephense-client"
      "ms-python.debugpy"
      "Tobermory.es6-string-html"
    ];

    previews = {
      enable = true;
      previews = {
        phpmyadmin = {
          command = [ "bash" "-lc" "php -S 0.0.0.0:$PORT -t $HOME/tools/phpmyadmin" ];
          manager = "web";
          env = { PORT = "$PORT"; };
        };
        backend = {
          command = [ "bash" "-c" "source backend/venv/bin/activate && python -m backend.app" ];
          manager = "web";
        };
      };
    };


    workspace = {
      onCreate = {
        default.openFiles = [ ".idx/dev.nix" "README.md" ];
        install-deps = "python3 -m venv backend/venv && backend/venv/bin/pip install -r backend/requirements.txt";
      };

      onStart = {
        start-mysql = ''
          export DATADIR="$HOME/mysql-data"
          export SOCK="$HOME/mysql.sock"
          rm -f "$SOCK"
          [ -d "$DATADIR/mysql" ] || mysqld --initialize-insecure --datadir="$DATADIR"
          nohup mysqld --datadir="$DATADIR" --socket="$SOCK" --port=3306 \
            --bind-address=0.0.0.0 --skip-networking=0 --skip-name-resolve --mysqlx=0 \
            >/tmp/mysqld.log 2>&1 &
          for i in {1..40}; do mysqladmin --socket="$SOCK" ping >/dev/null 2>&1 && break; sleep 0.5; done
        '';
      };
    };
  };
}
