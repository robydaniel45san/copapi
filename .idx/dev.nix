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
      };
    };


    workspace = {
      onCreate = {
        default.openFiles = [ ".idx/dev.nix" "README.md" ];
      };

      onStart = {
        # Inicializa data dir si no existe
      };
    };
  };
}
