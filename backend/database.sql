-- ##################################################################
-- # SCRIPT DEFINITIVO Y UNIFICADO PARA COPAPI (ESTRUCTURA + DATOS) #
-- ##################################################################

-- --- 0. CREACIÓN DE LA BASE DE DATOS ---
CREATE DATABASE IF NOT EXISTS `copapi_db_final_v5` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `copapi_db_final_v5`;


-- ##################################################################
-- #         1. CREACIÓN DE LA ESTRUCTURA (TABLAS)                #
-- ##################################################################

-- --- Catálogos Principales ---
CREATE TABLE `Roles` ( `id_rol` INT AUTO_INCREMENT PRIMARY KEY, `nombre_rol` VARCHAR(50) NOT NULL UNIQUE );
CREATE TABLE `Usuarios` ( `id_usuario` INT AUTO_INCREMENT PRIMARY KEY, `nombre_completo` VARCHAR(100) NOT NULL, `login` VARCHAR(50) NOT NULL UNIQUE, `password_hash` VARCHAR(255) NOT NULL, `fecha_caducidad_password` DATE NOT NULL, `id_rol` INT NOT NULL, `activo` BOOLEAN NOT NULL DEFAULT TRUE, FOREIGN KEY (`id_rol`) REFERENCES `Roles`(`id_rol`) );
CREATE TABLE `Barrios` ( `id_barrio` INT AUTO_INCREMENT PRIMARY KEY, `nombre` VARCHAR(100) NOT NULL UNIQUE );
CREATE TABLE `Proyectos` ( `id_proyecto` INT AUTO_INCREMENT PRIMARY KEY, `nombre_proyecto` VARCHAR(150) NOT NULL, `tipo_proyecto` ENUM('Agua Potable', 'Alcantarillado Sanitario') NOT NULL, `id_barrio` INT NOT NULL, FOREIGN KEY (`id_barrio`) REFERENCES `Barrios`(`id_barrio`) );
CREATE TABLE `Almacenes` ( `id_almacen` INT AUTO_INCREMENT PRIMARY KEY, `nombre` VARCHAR(100) NOT NULL UNIQUE, `ubicacion` VARCHAR(255) );
CREATE TABLE `Proveedores` ( `id_proveedor` INT AUTO_INCREMENT PRIMARY KEY, `nombre_proveedor` VARCHAR(150) NOT NULL UNIQUE );
CREATE TABLE `Materiales` ( `id_material` INT AUTO_INCREMENT PRIMARY KEY, `codigo` VARCHAR(50) NOT NULL UNIQUE, `nombre_material` VARCHAR(100) NOT NULL, `descripcion` TEXT );
CREATE TABLE `Choferes` ( `id_chofer` INT AUTO_INCREMENT PRIMARY KEY, `nombre_completo` VARCHAR(100) NOT NULL, `licencia` VARCHAR(20) NOT NULL UNIQUE );
CREATE TABLE `Vehiculos` ( `id_vehiculo` INT AUTO_INCREMENT PRIMARY KEY, `placa` VARCHAR(15) NOT NULL UNIQUE, `marca` VARCHAR(50), `modelo` VARCHAR(50) );
CREATE TABLE `MotivosDevolucion` ( `id_motivo` INT AUTO_INCREMENT PRIMARY KEY, `descripcion` VARCHAR(255) NOT NULL UNIQUE );

-- --- Tablas Transaccionales y de Resumen ---
CREATE TABLE `SolicitudesMateriales` ( `id_solicitud` INT AUTO_INCREMENT PRIMARY KEY, `id_proyecto` INT NOT NULL, `id_usuario_solicitante` INT NOT NULL, `fecha_solicitud` DATETIME NOT NULL, `estado` ENUM('Pendiente', 'Aprobada', 'Rechazada', 'Entregada Parcialmente', 'Entregada Completamente') NOT NULL, FOREIGN KEY (`id_proyecto`) REFERENCES `Proyectos`(`id_proyecto`), FOREIGN KEY (`id_usuario_solicitante`) REFERENCES `Usuarios`(`id_usuario`) );
CREATE TABLE `DetalleSolicitud` ( `id_detalle_solicitud` INT AUTO_INCREMENT PRIMARY KEY, `id_solicitud` INT NOT NULL, `id_material` INT NOT NULL, `cantidad_solicitada` DECIMAL(10, 2) NOT NULL, FOREIGN KEY (`id_solicitud`) REFERENCES `SolicitudesMateriales`(`id_solicitud`), FOREIGN KEY (`id_material`) REFERENCES `Materiales`(`id_material`) );
-- CREATE TABLE `Movimientos` ( `id_movimiento` INT AUTO_INCREMENT PRIMARY KEY, `tipo_movimiento` ENUM('Ingreso por Compra', 'Salida a Proyecto', 'Devolución de Proyecto', 'Ajuste Negativo', 'Transferencia') NOT NULL, `fecha` DATETIME NOT NULL, `comentario` TEXT, `id_usuario_registra` INT NOT NULL, `id_almacen_origen` INT NULL, `id_almacen_destino` INT NULL, `id_proveedor` INT NULL, `id_chofer` INT NULL, `id_vehiculo` INT NULL, `nombre_receptor` VARCHAR(100) NULL, `id_motivo_devolucion` INT NULL, `id_movimiento_origen` INT NULL, FOREIGN KEY (`id_usuario_registra`) REFERENCES `Usuarios`(`id_usuario`), FOREIGN KEY (`id_almacen_origen`) REFERENCES `Almacenes`(`id_almacen`), FOREIGN KEY (`id_almacen_destino`) REFERENCES `Almacenes`(`id_almacen`), FOREIGN KEY (`id_proveedor`) REFERENCES `Proveedores`(`id_proveedor`), FOREIGN KEY (`id_chofer`) REFERENCES `Choferes`(`id_chofer`), FOREIGN KEY (`id_vehiculo`) REFERENCES `Vehiculos`(`id_vehiculo`), FOREIGN KEY (`id_motivo_devolucion`) REFERENCES `MotivosDevolucion`(`id_motivo`), FOREIGN KEY (`id_movimiento_origen`) REFERENCES `Movimientos`(`id_movimiento`) );
CREATE TABLE `Movimientos` ( `id_movimiento` INT AUTO_INCREMENT PRIMARY KEY, `id_proyecto` INT NULL, `tipo_movimiento` ENUM('Ingreso por Compra', 'Salida a Proyecto', 'Devolución de Proyecto', 'Ajuste Negativo', 'Transferencia') NOT NULL, `fecha` DATETIME NOT NULL, `comentario` TEXT, `id_usuario_registra` INT NOT NULL, `id_almacen_origen` INT NULL, `id_almacen_destino` INT NULL, `id_proveedor` INT NULL, `id_chofer` INT NULL, `id_vehiculo` INT NULL, `nombre_receptor` VARCHAR(100) NULL, `id_motivo_devolucion` INT NULL, `id_movimiento_origen` INT NULL, FOREIGN KEY (`id_usuario_registra`) REFERENCES `Usuarios`(`id_usuario`), FOREIGN KEY (`id_almacen_origen`) REFERENCES `Almacenes`(`id_almacen`), FOREIGN KEY (`id_almacen_destino`) REFERENCES `Almacenes`(`id_almacen`), FOREIGN KEY (`id_proveedor`) REFERENCES `Proveedores`(`id_proveedor`), FOREIGN KEY (`id_chofer`) REFERENCES `Choferes`(`id_chofer`), FOREIGN KEY (`id_vehiculo`) REFERENCES `Vehiculos`(`id_vehiculo`), FOREIGN KEY (`id_motivo_devolucion`) REFERENCES `MotivosDevolucion`(`id_motivo`), FOREIGN KEY (`id_movimiento_origen`) REFERENCES `Movimientos`(`id_movimiento`), FOREIGN KEY (`id_proyecto`) REFERENCES `Proyectos`(`id_proyecto`));

CREATE TABLE `DetalleMovimiento` ( `id_detalle_movimiento` INT AUTO_INCREMENT PRIMARY KEY, `id_movimiento` INT NOT NULL, `id_material` INT NOT NULL, `cantidad` DECIMAL(10, 2) NOT NULL, FOREIGN KEY (`id_movimiento`) REFERENCES `Movimientos`(`id_movimiento`), FOREIGN KEY (`id_material`) REFERENCES `Materiales`(`id_material`) );
CREATE TABLE `Inventario` ( `id_inventario` INT AUTO_INCREMENT PRIMARY KEY, `id_almacen` INT NOT NULL, `id_material` INT NOT NULL, `stock` DECIMAL(10, 2) NOT NULL DEFAULT 0.00, `ultima_actualizacion` DATETIME NOT NULL, FOREIGN KEY (`id_almacen`) REFERENCES `Almacenes`(`id_almacen`), FOREIGN KEY (`id_material`) REFERENCES `Materiales`(`id_material`), UNIQUE (`id_almacen`, `id_material`) );
CREATE TABLE `EntregaSolicitud` ( `id_entrega` INT AUTO_INCREMENT PRIMARY KEY, `id_detalle_movimiento` INT NOT NULL COMMENT 'El item específico que salió del almacén.', `id_detalle_solicitud` INT NOT NULL COMMENT 'El item específico que se pidió.', `cantidad_entregada` DECIMAL(10, 2) NOT NULL, FOREIGN KEY (`id_detalle_movimiento`) REFERENCES `DetalleMovimiento`(`id_detalle_movimiento`), FOREIGN KEY (`id_detalle_solicitud`) REFERENCES `DetalleSolicitud`(`id_detalle_solicitud`) );

-- --- Tabla de Bitácora (Versión Corregida) ---
CREATE TABLE `Bitacora` (
  `id_bitacora` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `fecha_hora` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `id_usuario` INT NOT NULL,
  `operacion` VARCHAR(50) NOT NULL,
  `tablaAfectada` VARCHAR(50) NULL COMMENT 'La tabla sobre la que se hizo la operación',
  `descripcion` TEXT NOT NULL,
  FOREIGN KEY (`id_usuario`) REFERENCES `Usuarios`(`id_usuario`)
);

-- ##################################################################
-- #      2. POBLACIÓN DE DATOS COMPLETA Y UNIFICADA            #
-- ##################################################################

-- --- PASO 1: Llenamos los catálogos con todos los datos ---
INSERT INTO `Roles` (`nombre_rol`) VALUES ('Jefe de Almacén'), ('Encargado de Proyecto'), ('Administrador');
INSERT INTO `Usuarios` (`nombre_completo`, `login`, `password_hash`, `fecha_caducidad_password`, `id_rol`) VALUES ('Juan Pérez (Almacén)', 'jperez', 'hash', '2025-12-31', 1), ('Ana Gómez (Proyectos)', 'agomez', 'hash', '2025-12-31', 2), ('Luis Roca (Admin)', 'lroca', 'hash', '2025-12-31', 3);
INSERT INTO `Barrios` (`nombre`) VALUES ('Pampa de la Isla'), ('Plan 3000'), ('Villa 1ro de Mayo'), ('Urubó'), ('Equipetrol');
INSERT INTO `Proveedores` (`nombre_proveedor`) VALUES ('Ferretería El Constructor'), ('Importadora de Tuberías S.R.L.'), ('Aceros S.A.');
INSERT INTO `Materiales` (`codigo`, `nombre_material`) VALUES 
('CEM-001', 'Cemento Cola'), ('TUB-PVC-004', 'Tubo PVC 4 pulgadas'), ('ACR-CRG-008', 'Fierro Corrugado 8mm'), ('ACR-CRG-010', 'Fierro Corrugado 10mm'), ('GRV-001', 'Grava Fina (m3)'), ('ARN-001', 'Arena (m3)'), ('ALQ-001', 'Alquitrán (Galón)');
INSERT INTO `Proyectos` (`nombre_proyecto`, `tipo_proyecto`, `id_barrio`) VALUES 
('Agua Potable UV-150', 'Agua Potable', 1), 
('Alcantarillado Sanitario Plan 3000', 'Alcantarillado Sanitario', 2),
('Conexiones Villa 1ro de Mayo', 'Agua Potable', 3),
('Agua Potable Urubó Fase II', 'Agua Potable', 4),
('Conexiones Equipetrol', 'Agua Potable', 5);
INSERT INTO `Almacenes` (`nombre`, `ubicacion`) VALUES ('Almacén Central', 'Parque Industrial PI-7'), ('Depósito Norte', 'Av. G77, Km 8');
INSERT INTO `Choferes` (`nombre_completo`, `licencia`) VALUES ('Carlos Soliz', 'LIC-CS-111'), ('Mario Durán', 'LIC-MD-222'), ('Luisa Vaca', 'LIC-LV-333');
INSERT INTO `Vehiculos` (`placa`, `marca`, `modelo`) VALUES ('1234-ABC', 'Toyota', 'Hilux'), ('5678-XYZ', 'Nissan', 'Frontier'), ('9012-QRS', 'Volvo', 'FMX');
INSERT INTO `MotivosDevolucion` (`descripcion`) VALUES ('Material Sobrante'), ('Material Defectuoso'), ('Despacho Incorrecto');

-- --- PASO 2: Se inicializa el inventario en CERO ---
INSERT INTO `Inventario` (`id_almacen`, `id_material`, `stock`, `ultima_actualizacion`) VALUES 
(1, 1, 0, NOW()), (1, 2, 0, NOW()), (1, 3, 0, NOW()), (1, 4, 0, NOW()), (1, 5, 0, NOW()), (1, 6, 0, NOW()), (1, 7, 0, NOW()),
(2, 1, 0, NOW()), (2, 2, 0, NOW()), (2, 3, 0, NOW()), (2, 4, 0, NOW()), (2, 5, 0, NOW()), (2, 6, 0, NOW()), (2, 7, 0, NOW());

-- --- PASO 3: Compra masiva de materiales al Almacén Central ---
INSERT INTO `Movimientos` (`id_proyecto`,`tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_proveedor`, `id_almacen_destino`) VALUES (NULL,'Ingreso por Compra', '2025-08-01 09:00:00', 1, 1, 1);
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (1, 1, 200), (1, 5, 50), (1, 6, 50), (1, 7, 100);
UPDATE `Inventario` SET stock=200, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=1;
UPDATE `Inventario` SET stock=50, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=5;
UPDATE `Inventario` SET stock=50, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=6;
UPDATE `Inventario` SET stock=100, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=7;
INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`) VALUES (1, 'CREATE', 'Movimientos', 'Usuario jperez registró Ingreso de Compra con ID 1.');

INSERT INTO `Movimientos` (`id_proyecto`,`tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_proveedor`, `id_almacen_destino`) VALUES (NULL,'Ingreso por Compra', '2025-08-02 10:00:00', 1, 3, 1);
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (2, 2, 150), (2, 3, 1000), (2, 4, 800);
UPDATE `Inventario` SET stock=150, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=2;
UPDATE `Inventario` SET stock=1000, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=3;
UPDATE `Inventario` SET stock=800, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=4;

-- --- PASO 4: Transferencia de stock al Depósito Norte ---
INSERT INTO `Movimientos` (`id_proyecto`,`tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `id_almacen_destino`) VALUES (NULL, 'Transferencia', '2025-08-05 11:00:00', 1, 1, 2);
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (3, 3, 200), (3, 7, 30);
UPDATE `Inventario` SET stock=stock-200, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=3;
UPDATE `Inventario` SET stock=stock+200, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=3;
UPDATE `Inventario` SET stock=stock-30, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=7;
UPDATE `Inventario` SET stock=stock+30, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=7;

-- --- PASO 5: Proyecto Urubó solicita y recibe una entrega en dos partes ---
INSERT INTO `SolicitudesMateriales` (`id_proyecto`, `id_usuario_solicitante`, `fecha_solicitud`, `estado`) VALUES (4, 2, '2025-08-10 09:30:00', 'Aprobada');
INSERT INTO `DetalleSolicitud` (`id_solicitud`, `id_material`, `cantidad_solicitada`) VALUES (1, 3, 250), (1, 7, 20);

-- Primera entrega (parcial)
INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `id_chofer`, `id_vehiculo`, `nombre_receptor`) VALUES (4, 'Salida a Proyecto', '2025-08-11 14:00:00', 1, 2, 3, 3, 'Recepción Urubó');
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (4, 3, 200), (4, 7, 20);
UPDATE `Inventario` SET stock=stock-200, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=3;
UPDATE `Inventario` SET stock=stock-20, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=7;
UPDATE `SolicitudesMateriales` SET estado='Entregada Parcialmente' WHERE id_solicitud=1;
INSERT INTO `EntregaSolicitud` (`id_detalle_movimiento`, `id_detalle_solicitud`, `cantidad_entregada`) VALUES (6, 1, 200), (7, 2, 20);

-- Segunda entrega (resto)
INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `id_chofer`, `id_vehiculo`, `nombre_receptor`) VALUES (4, 'Salida a Proyecto', '2025-08-12 09:00:00', 1, 1, 1, 1, 'Recepción Urubó');
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (5, 3, 50);
UPDATE `Inventario` SET stock=stock-50, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=3;
UPDATE `SolicitudesMateriales` SET estado='Entregada Completamente' WHERE id_solicitud=1;
INSERT INTO `EntregaSolicitud` (`id_detalle_movimiento`, `id_detalle_solicitud`, `cantidad_entregada`) VALUES (8, 1, 50);

-- --- PASO 6: El proyecto Urubó devuelve Fierro sobrante ---
INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_destino`, `id_motivo_devolucion`, `id_movimiento_origen`) VALUES (4, 'Devolución de Proyecto', '2025-08-20 16:00:00', 1, 2, 1, 4);
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (6, 3, 15);
UPDATE `Inventario` SET stock=stock+15, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=3;
INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`) VALUES (1, 'CREATE', 'Movimientos', 'Usuario jperez registró Devolución del proyecto Urubó (ID Movimiento 6).');

-- --- PASO 7: Se da de baja Alquitrán dañado ---
INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `comentario`) VALUES (NULL, 'Ajuste Negativo', '2025-08-22 10:00:00', 1, 2, 'Se encontraron 3 galones con fugas.');
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (7, 7, 3);
UPDATE `Inventario` SET stock=stock-3, ultima_actualizacion=NOW() WHERE id_almacen=2 AND id_material=7;

-- --- PASO 8: Añadir datos de ejemplo para salidas a proyecto (compatible con nueva nomenclatura) ---
INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `comentario`) VALUES (1, 'Salida a Proyecto', '2025-09-05 10:00:00', 1, 1, 'Materiales para inicio de proyecto UV-150');
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (8, 1, 50), (8, 3, 100);
UPDATE `Inventario` SET stock=stock-50, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=1;
UPDATE `Inventario` SET stock=stock-100, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=3;

INSERT INTO `Movimientos` (`id_proyecto`, `tipo_movimiento`, `fecha`, `id_usuario_registra`, `id_almacen_origen`, `comentario`) VALUES (2, 'Salida a Proyecto', '2025-09-05 14:30:00', 2, 1, 'Entrega para Plan 3000');
INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`) VALUES (9, 2, 25), (9, 4, 200);
UPDATE `Inventario` SET stock=stock-25, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=2;
UPDATE `Inventario` SET stock=stock-200, ultima_actualizacion=NOW() WHERE id_almacen=1 AND id_material=4;

INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`) VALUES (1, 'CREATE', 'Movimientos', 'Salida a proyecto UV-150 con ID 8');
INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`) VALUES (2, 'CREATE', 'Movimientos', 'Salida a proyecto Plan 3000 con ID 9');

-- ##################################################################
-- #        IMPLEMENTACIONES SQL PARA FUNCIONALIDADES AVANZADAS   #
-- ##################################################################

USE `copapi_db_final_v5`;

-- 1. ÍNDICES
-- Optimizan las consultas de búsqueda. Se crean en columnas que se usan frecuentemente en cláusulas WHERE y JOIN.
-- ==================================================================

-- Índice para búsquedas en la tabla Usuarios por login
CREATE INDEX idx_usuarios_login ON `Usuarios` (`login`);

-- Índice para búsquedas en la tabla Materiales por nombre
CREATE INDEX idx_materiales_nombre ON `Materiales` (`nombre_material`);

-- Índice para búsquedas en la tabla Movimientos por tipo y fecha
CREATE INDEX idx_movimientos_tipo_fecha ON `Movimientos` (`tipo_movimiento`, `fecha`);

-- Índice compuesto para búsquedas de inventario por almacén y material
CREATE INDEX idx_inventario_almacen_material ON `Inventario` (`id_almacen`, `id_material`);


-- 2. PROCEDIMIENTOS ALMACENADOS
-- Facilitan la ejecución de tareas comunes y complejas, mejorando la seguridad y el rendimiento.
-- ==================================================================

-- Ejemplo 1: Procedimiento para registrar un nuevo movimiento de "Ingreso por Compra"
DELIMITER $$
CREATE PROCEDURE `sp_registrar_ingreso_compra`(
    IN p_id_usuario_registra INT,
    IN p_id_proveedor INT,
    IN p_id_almacen_destino INT,
    IN p_comentario TEXT,
    IN p_material_id INT,
    IN p_cantidad DECIMAL(10, 2)
)
BEGIN
    DECLARE v_id_movimiento INT;
    
    -- Manejador de errores: si algo falla, revierte la transacción
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error en la transacción de ingreso de compra. Se ha revertido el proceso.';
    END;

    -- Inicia la transacción
    START TRANSACTION;

    -- Inserta el movimiento principal (id_proyecto es NULL para ingresos por compra)
    INSERT INTO `Movimientos` (
        `tipo_movimiento`, `fecha`, `id_usuario_registra`, 
        `id_proveedor`, `id_almacen_destino`, `comentario`, `id_proyecto`
    ) VALUES (
        'Ingreso por Compra', NOW(), p_id_usuario_registra, 
        p_id_proveedor, p_id_almacen_destino, p_comentario, NULL
    );
    
    SET v_id_movimiento = LAST_INSERT_ID();

    -- Inserta el detalle del movimiento
    INSERT INTO `DetalleMovimiento` (`id_movimiento`, `id_material`, `cantidad`)
    VALUES (v_id_movimiento, p_material_id, p_cantidad);

    -- Actualiza el stock en el inventario. Si el registro no existe, lo crea.
    INSERT INTO `Inventario` (`id_almacen`, `id_material`, `stock`, `ultima_actualizacion`)
    VALUES (p_id_almacen_destino, p_material_id, p_cantidad, NOW())
    ON DUPLICATE KEY UPDATE
        `stock` = /*html*/ `stock` + p_cantidad,
        `ultima_actualizacion` = NOW();

    -- Confirma la transacción
    COMMIT;
END$$
DELIMITER ;

-- Ejemplo 2: Procedimiento para registrar una salida a proyecto
DELIMITER $$
CREATE PROCEDURE sp_registrar_salida_proyecto(
    IN p_id_usuario_registra INT,
    IN p_id_almacen_origen INT,
    IN p_id_chofer INT,
    IN p_id_vehiculo INT,
    IN p_nombre_receptor VARCHAR(100),
    IN p_id_proyecto INT,
    IN p_material_id INT,
    IN p_cantidad DECIMAL(10, 2)
)
BEGIN
    DECLARE v_stock_actual DECIMAL(10, 2);
    DECLARE v_id_movimiento INT;

    -- Manejador de errores: revierte la transacción
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error en la transacción de salida. Se ha revertido el proceso.';
    END;
    
    -- Inicia la transacción
    START TRANSACTION;

    -- >> MODIFICACIÓN CLAVE: Se añade "FOR UPDATE" para bloquear explícitamente la fila del inventario.
    -- Esto previene condiciones de carrera (race conditions) al dar salida a materiales.
    SELECT stock INTO v_stock_actual
    FROM Inventario
    WHERE id_almacen = p_id_almacen_origen AND id_material = p_material_id
    FOR UPDATE;

    -- Valida que haya suficiente stock
    IF v_stock_actual >= p_cantidad THEN
        -- Inserta el movimiento principal (ahora incluye id_proyecto)
        INSERT INTO Movimientos (
            tipo_movimiento, fecha, id_usuario_registra, id_almacen_origen, 
            id_chofer, id_vehiculo, nombre_receptor, id_proyecto
        ) VALUES (
            'Salida a Proyecto', NOW(), p_id_usuario_registra, 
            p_id_almacen_origen, p_id_chofer, p_id_vehiculo, 
            p_nombre_receptor, p_id_proyecto
        );

        SET v_id_movimiento = LAST_INSERT_ID();

        -- Inserta el detalle del movimiento
        INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
        VALUES (v_id_movimiento, p_material_id, p_cantidad);

        -- Actualiza el inventario
        UPDATE Inventario
        SET stock = stock - p_cantidad, ultima_actualizacion = NOW()
        WHERE id_almacen = p_id_almacen_origen AND id_material = p_material_id;
    ELSE
        -- Si no hay suficiente stock, lanza un error y el handler lo revierte
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: No hay suficiente stock disponible para esta salida.';
    END IF;

    -- Si todo fue exitoso, confirma la transacción
    COMMIT;
END$$
DELIMITER ;

-- Ejemplo 2.5: Procedimiento para registrar una salida a proyecto (uso directo)
DELIMITER $$
CREATE PROCEDURE sp_registrar_salida_proyecto(
    IN p_id_usuario_registra INT,
    IN p_id_proyecto INT,
    IN p_id_almacen_origen INT,
    IN p_comentario TEXT,
    IN p_material_id INT,
    IN p_cantidad DECIMAL(10, 2)
)
BEGIN
    DECLARE v_stock_actual DECIMAL(10, 2);
    DECLARE v_id_movimiento INT;
    DECLARE v_error_message TEXT;

    -- Manejador de errores: revierte la transacción
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error en la transacción de salida a proyecto. Se ha revertido el proceso.';
    END;
    
    -- Inicia la transacción
    START TRANSACTION;

    -- Verificar stock disponible con bloqueo
    SELECT stock INTO v_stock_actual
    FROM Inventario
    WHERE id_almacen = p_id_almacen_origen AND id_material = p_material_id
    FOR UPDATE;

    -- Validar que haya suficiente stock
    IF v_stock_actual >= p_cantidad THEN
        -- Insertar el movimiento principal
        INSERT INTO Movimientos (
            tipo_movimiento, fecha, id_usuario_registra, id_almacen_origen, 
            comentario, id_proyecto
        ) VALUES (
            'Salida a Proyecto', NOW(), p_id_usuario_registra, 
            p_id_almacen_origen, p_comentario, p_id_proyecto
        );

        SET v_id_movimiento = LAST_INSERT_ID();

        -- Insertar el detalle del movimiento
        INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
        VALUES (v_id_movimiento, p_material_id, p_cantidad);

        -- Actualizar el inventario
        UPDATE Inventario
        SET stock = stock - p_cantidad, ultima_actualizacion = NOW()
        WHERE id_almacen = p_id_almacen_origen AND id_material = p_material_id;
        
        -- Registrar en bitácora
        INSERT INTO Bitacora (id_usuario, operacion, tablaAfectada, descripcion)
        VALUES (p_id_usuario_registra, 'CREATE', 'Movimientos', 
                CONCAT('Salida a proyecto ID: ', p_id_proyecto, ' - Material: ', p_material_id, ' - Cantidad: ', p_cantidad));
    ELSE
        -- Si no hay suficiente stock, construir mensaje de error
        SET v_error_message = CONCAT('Error: Stock insuficiente. Disponible: ', v_stock_actual, ', Solicitado: ', p_cantidad);
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error_message;
    END IF;

    -- Si todo fue exitoso, confirmar la transacción
    COMMIT;
END$$
DELIMITER ;

-- Ejemplo 3: Procedimiento para crear una solicitud de material
DELIMITER $$
CREATE PROCEDURE `sp_crear_solicitud`(
    IN p_id_proyecto INT,
    IN p_id_usuario_solicitante INT,
    IN p_material_id INT,
    IN p_cantidad DECIMAL(10, 2)
)
BEGIN
    DECLARE v_id_solicitud INT;
    
    -- Manejador de errores para revertir la creación de la solicitud
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error al crear la solicitud. Se ha revertido el proceso.';
    END;

    -- Inicia la transacción
    START TRANSACTION;
    
    -- Crea el registro de la solicitud
    INSERT INTO `SolicitudesMateriales` (`id_proyecto`, `id_usuario_solicitante`, `fecha_solicitud`, `estado`)
    VALUES (p_id_proyecto, p_id_usuario_solicitante, NOW(), 'Pendiente');
    
    SET v_id_solicitud = LAST_INSERT_ID();

    -- Crea el detalle de la solicitud
    INSERT INTO `DetalleSolicitud` (`id_solicitud`, `id_material`, `cantidad_solicitada`)
    VALUES (v_id_solicitud, p_material_id, p_cantidad);

    -- Confirma la transacción
    COMMIT;
END$$
DELIMITER ;

-- Ejemplo 4: Procedimiento para despachar una solicitud de material
DELIMITER $$
CREATE PROCEDURE `sp_despachar_solicitud`(
    IN p_id_solicitud INT,
    IN p_id_usuario_despacha INT,
    IN p_id_almacen_origen INT
)
BEGIN
    DECLARE v_id_detalle_solicitud INT;
    DECLARE v_material_id INT;
    DECLARE v_cantidad_solicitada DECIMAL(10, 2);
    DECLARE v_id_proyecto INT;
    DECLARE v_id_movimiento INT;
    DECLARE v_stock_actual DECIMAL(10, 2);
    DECLARE v_error_message TEXT;
    DECLARE done INT DEFAULT FALSE;
    
    -- Cursor para iterar sobre los materiales de la solicitud
    DECLARE cur_materiales CURSOR FOR
        SELECT `id_detalle_solicitud`, `id_material`, `cantidad_solicitada`
        FROM `DetalleSolicitud`
        WHERE `id_solicitud` = p_id_solicitud;

    -- Manejador para NOT FOUND debe declararse después de todas las variables
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Manejador de errores para revertir todo
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error al despachar la solicitud. Se ha revertido el proceso.';
    END;

    -- Obtiene el ID del proyecto de la solicitud
    SELECT id_proyecto INTO v_id_proyecto 
    FROM SolicitudesMateriales 
    WHERE id_solicitud = p_id_solicitud;

    -- Inicia la transacción
    START TRANSACTION;

    -- 1. Actualiza el estado de la solicitud a 'Entregada Completamente' (o 'Parcialmente')
    UPDATE `SolicitudesMateriales` SET `estado` = 'Entregada Completamente' WHERE `id_solicitud` = p_id_solicitud;

    -- 2. Itera sobre cada material solicitado
    OPEN cur_materiales;
    read_loop: LOOP
        FETCH cur_materiales INTO v_id_detalle_solicitud, v_material_id, v_cantidad_solicitada;
        IF done THEN
            LEAVE read_loop;
        END IF;

        -- Verifica el stock actual
        SELECT `stock` INTO v_stock_actual
        FROM `Inventario`
        WHERE `id_almacen` = p_id_almacen_origen AND `id_material` = v_material_id;
        
        -- Si no hay suficiente stock, lanza un error que será manejado por el handler
        IF v_stock_actual < v_cantidad_solicitada THEN
            -- Construir el mensaje de error usando SET
            SET v_error_message = CONCAT('Error: Stock insuficiente para el material ID: ', v_material_id, '. Stock actual: ', v_stock_actual, ', Solicitado: ', v_cantidad_solicitada);
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_error_message;
        END IF;

        -- Inserta el movimiento de salida (ahora incluye id_proyecto)
        INSERT INTO `Movimientos` (
            `tipo_movimiento`, 
            `fecha`, 
            `id_usuario_registra`, 
            `id_almacen_origen`, 
            `comentario`,
            `id_proyecto`
        )
        VALUES (
            'Salida a Proyecto', 
            NOW(), 
            p_id_usuario_despacha, 
            p_id_almacen_origen, 
            CONCAT('Despacho de Solicitud ID: ', p_id_solicitud),
            v_id_proyecto
        );

        SET v_id_movimiento = LAST_INSERT_ID();

        -- Inserta el detalle del movimiento
        INSERT INTO DetalleMovimiento (id_movimiento, id_material, cantidad)
        VALUES (v_id_movimiento, v_material_id, v_cantidad_solicitada);

        -- Actualiza el inventario
        UPDATE `Inventario`
        SET `stock` = /*html*/ `stock` - v_cantidad_solicitada, `ultima_actualizacion` = NOW()
        WHERE `id_almacen` = p_id_almacen_origen AND `id_material` = v_material_id;

    END LOOP;
    CLOSE cur_materiales;

    -- Confirma la transacción
    COMMIT;
END$$
DELIMITER ;

-- 3. CURSORES
-- Permiten procesar filas de una en una, útil para la lógica de negocio que no se puede manejar con SQL estándar.
-- ==================================================================

-- Ejemplo 1: Procedimiento con cursor para generar un reporte de inventario con bajo stock
DELIMITER $$
CREATE PROCEDURE `sp_generar_reporte_stock_bajo`(
    IN p_umbral_stock INT
)
BEGIN
    -- Declaraciones deben ir al principio
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_id_material INT;
    DECLARE v_nombre_material VARCHAR(100);
    DECLARE v_stock_total DECIMAL(10, 2);
    
    DECLARE cur_materiales CURSOR FOR
        SELECT
            M.id_material,
            M.nombre_material,
            SUM(I.stock) AS `stock_total`
        FROM `Materiales` AS M
        INNER JOIN `Inventario` AS I ON M.id_material = I.id_material
        GROUP BY M.id_material, M.nombre_material;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
    
    -- Iniciar transacción para consistencia en la lectura
    START TRANSACTION;

    -- Lógica del procedimiento
    CREATE TEMPORARY TABLE `ReporteStockBajo` (
        `nombre_material` VARCHAR(100),
        `stock_actual` DECIMAL(10, 2),
        `id_material` INT
    );

    OPEN cur_materiales;

    read_loop: LOOP
        FETCH cur_materiales INTO v_id_material, v_nombre_material, v_stock_total;

        IF v_done THEN
            LEAVE read_loop;
        END IF;

        IF v_stock_total < p_umbral_stock THEN
            INSERT INTO `ReporteStockBajo` (`nombre_material`, `stock_actual`, `id_material`)
            VALUES (v_nombre_material, v_stock_total, v_id_material);
        END IF;

    END LOOP;

    CLOSE cur_materiales;
    
    -- Confirmar transacción
    COMMIT;
    
    -- Mostrar resultados
    SELECT 
        rb.nombre_material,
        rb.stock_actual,
        (SELECT COUNT(*) FROM Movimientos WHERE id_material = rb.id_material AND tipo_movimiento = 'Salida a Proyecto' AND fecha > DATE_SUB(NOW(), INTERVAL 30 DAY)) AS movimientos_ultimos_30_dias
    FROM `ReporteStockBajo` rb
    ORDER BY rb.stock_actual ASC;
    
    DROP TEMPORARY TABLE `ReporteStockBajo`;
END$$
DELIMITER ;

-- Ejemplo 2: Procedimiento con cursor para calcular y actualizar el estado de los proyectos
DELIMITER $$
CREATE PROCEDURE `sp_actualizar_estado_proyectos`()
BEGIN
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_id_proyecto INT;
    DECLARE v_nombre_proyecto VARCHAR(150);
    DECLARE v_solicitudes_pendientes INT;
    DECLARE v_movimientos_recientes INT;
    
    DECLARE cur_proyectos CURSOR FOR
        SELECT `id_proyecto`, `nombre_proyecto` FROM `Proyectos`;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
    
    -- Iniciar transacción
    START TRANSACTION;

    -- Crear tabla temporal para resultados
    CREATE TEMPORARY TABLE `EstadoProyectos` (
        `id_proyecto` INT,
        `nombre_proyecto` VARCHAR(150),
        `solicitudes_pendientes` INT,
        `movimientos_recientes` INT,
        `estado` VARCHAR(50)
    );

    OPEN cur_proyectos;

    read_loop: LOOP
        FETCH cur_proyectos INTO v_id_proyecto, v_nombre_proyecto;

        IF v_done THEN
            LEAVE read_loop;
        END IF;

        -- Contar solicitudes pendientes
        SELECT COUNT(*) INTO v_solicitudes_pendientes
        FROM `SolicitudesMateriales`
        WHERE `id_proyecto` = v_id_proyecto
        AND `estado` NOT IN ('Entregada Completamente', 'Rechazada');

        -- Contar movimientos recientes (últimos 7 días)
        SELECT COUNT(*) INTO v_movimientos_recientes
        FROM `Movimientos`
        WHERE `id_proyecto` = v_id_proyecto
        AND `fecha` > DATE_SUB(NOW(), INTERVAL 7 DAY)
        AND `tipo_movimiento` IN ('Salida a Proyecto', 'Devolución de Proyecto');

        -- Determinar estado del proyecto
        INSERT INTO `EstadoProyectos` (`id_proyecto`, `nombre_proyecto`, `solicitudes_pendientes`, `movimientos_recientes`, `estado`)
        VALUES (
            v_id_proyecto,
            v_nombre_proyecto,
            v_solicitudes_pendientes,
            v_movimientos_recientes,
            CASE 
                WHEN v_solicitudes_pendientes = 0 AND v_movimientos_recientes = 0 THEN 'Inactivo'
                WHEN v_solicitudes_pendientes = 0 THEN 'Finalizando'
                WHEN v_movimientos_recientes > 0 THEN 'Activo'
                ELSE 'Pendiente de atención'
            END
        );

    END LOOP;

    CLOSE cur_proyectos;
    
    -- Confirmar transacción
    COMMIT;
    
    -- Mostrar resultados
    SELECT * FROM `EstadoProyectos` ORDER BY `estado`, `nombre_proyecto`;
    
    DROP TEMPORARY TABLE `EstadoProyectos`;
END$$
DELIMITER ;


-- 4. TRIGGERS
-- Se activan automáticamente en respuesta a eventos (INSERT, UPDATE, DELETE) en una tabla.
-- ==================================================================

-- Ejemplo 1: Trigger `trg_movimientos_after_insert`
DELIMITER $$
CREATE TRIGGER `trg_bitacora_movimientos`
AFTER INSERT ON `Movimientos`
FOR EACH ROW
BEGIN
    DECLARE v_nombre_usuario VARCHAR(100);
    SELECT `nombre_completo` INTO v_nombre_usuario FROM `Usuarios` WHERE `id_usuario` = NEW.`id_usuario_registra`;
    
    INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`)
    VALUES (NEW.`id_usuario_registra`, 'INSERT', 'Movimientos', CONCAT('Movimiento de tipo "', NEW.`tipo_movimiento`, '" registrado por ', v_nombre_usuario, ' (ID: ', NEW.`id_movimiento`, ').'));
END$$
DELIMITER ;

-- Ejemplo 2: Trigger `trg_solicitud_update_after`
DELIMITER $$
CREATE TRIGGER `trg_solicitud_update_after`
AFTER UPDATE ON `SolicitudesMateriales`
FOR EACH ROW
BEGIN
    DECLARE v_nombre_usuario VARCHAR(100);
    SELECT `nombre_completo` INTO v_nombre_usuario FROM `Usuarios` WHERE `id_usuario` = NEW.`id_usuario_solicitante`;
    
    IF NEW.estado <> OLD.estado THEN
        INSERT INTO `Bitacora` (`id_usuario`, `operacion`, `tablaAfectada`, `descripcion`)
        VALUES (NEW.`id_usuario_solicitante`, 'UPDATE', 'SolicitudesMateriales', CONCAT('Estado de solicitud (ID: ', NEW.`id_solicitud`, ') cambiado de "', OLD.estado, '" a "', NEW.estado, '" por ', v_nombre_usuario, '.'));
    END IF;
END$$
DELIMITER ;

-- Ejemplo 3: Trigger `trg_inventario_before_update`
DELIMITER $$
CREATE TRIGGER `trg_inventario`
BEFORE UPDATE ON `Inventario`
FOR EACH ROW
BEGIN
    IF NEW.`stock` < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: El stock no puede ser negativo.';
    END IF;
END$$
DELIMITER ;


-- 5. FUNCIONES
-- Devuelven un solo valor, son útiles para cálculos y lógica reutilizable en consultas.
-- ==================================================================

-- Ejemplo 1: Función para obtener el stock total de un material en todos los almacenes
DELIMITER $$
CREATE FUNCTION `fn_stock_total_material`(p_id_material INT)
RETURNS DECIMAL(10, 2)
READS SQL DATA
BEGIN
    DECLARE v_stock DECIMAL(10, 2);
    SELECT SUM(`stock`) INTO v_stock
    FROM `Inventario`
    WHERE `id_material` = p_id_material;
    RETURN IFNULL(v_stock, 0.00);
END$$
DELIMITER ;

-- Ejemplo 2: Función para calcular el saldo de un usuario
DELIMITER $$
CREATE FUNCTION `fn_calcular_saldo_usuario`(p_id_usuario INT)
RETURNS VARCHAR(100)
READS SQL DATA
BEGIN
    DECLARE v_saldo DECIMAL(10, 2);
    SELECT COUNT(*) INTO v_saldo
    FROM `Movimientos`
    WHERE `id_usuario_registra` = p_id_usuario;
    RETURN CONCAT('Movimientos registrados: ', v_saldo);
END$$
DELIMITER ;

-- Ejemplo 3: Función para obtener los días desde la última actualización de un inventario
DELIMITER $$
CREATE FUNCTION `fn_dias_desde_ultima_actualizacion`(p_id_almacen INT, p_id_material INT)
RETURNS INT
READS SQL DATA
BEGIN
    DECLARE v_fecha_actualizacion DATETIME;
    SELECT `ultima_actualizacion` INTO v_fecha_actualizacion
    FROM `Inventario`
    WHERE `id_almacen` = p_id_almacen AND `id_material` = p_id_material;
    
    IF v_fecha_actualizacion IS NULL THEN
        RETURN -1;
    ELSE
        RETURN DATEDIFF(NOW(), v_fecha_actualizacion);
    END IF;
END$$
DELIMITER ;