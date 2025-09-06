# COPAPI - Guía para generar APK Android

## Resumen
Tu aplicación web COPAPI ha sido configurada para ser empaquetada como una aplicación Android usando Capacitor. Esto permitirá que tu aplicación web funcione como una app nativa en dispositivos Android.

## Requisitos previos

1. **Java JDK** (versión 11 o 17 recomendada)
   ```bash
   sudo apt install openjdk-17-jdk
   ```

2. **Android SDK** (incluido en Android Studio)
   - Descargar Android Studio: https://developer.android.com/studio
   - O instalar Android SDK CLI

3. **Variables de entorno**
   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/tools
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
   ```

## Pasos para generar el APK

### Opción 1: Usando el script automático (recomendado)
```bash
cd /home/user/copapi/frontend
./build-apk.sh
```

### Opción 2: Manualmente

1. **Actualizar archivos web**
   ```bash
   cp -r css js *.html *.ico www/
   cp js/core/config.js www/js/core/config.js
   ```

2. **Sincronizar con Android**
   ```bash
   npx cap sync android
   ```

3. **Construir APK**
   ```bash
   cd android
   ./gradlew assembleDebug
   ```

### Opción 3: Usando Android Studio (más confiable)

1. **Abrir Android Studio**
2. **Open an existing Android Studio project**
3. **Navegar a**: `/home/user/copapi/frontend/android`
4. **Esperar** a que se sincronicen las dependencias (puede tardar varios minutos)
5. **Build > Generate Signed Bundle / APK**
6. **Seleccionar APK**
7. **Crear keystore** (primera vez) o usar existente
8. **Seguir los pasos del asistente**

## Configuración importante

### URL del Backend
La configuración actual apunta a `http://192.168.1.100:5050/api`. Debes cambiar esto por tu IP local real:

```javascript
// En /home/user/copapi/frontend/js/core/config.js
API_BASE_URL: 'http://TU_IP_LOCAL:5050/api',
```

### Permisos Android
La aplicación incluye automáticamente los permisos necesarios para acceso a internet.

## Resultados

### APK Debug
- **Ubicación**: `/home/user/copapi/frontend/android/app/build/outputs/apk/debug/app-debug.apk`
- **Uso**: Para pruebas y desarrollo
- **Firma**: Firma de debug automática

### APK Release
- **Ubicación**: Se genera al usar "Generate Signed Bundle/APK"
- **Uso**: Para distribución en Google Play
- **Firma**: Requiere keystore propio

## Instalación en dispositivo

### Usando ADB
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Manualmente
1. Copiar el APK al dispositivo
2. Habilitar "Instalación de apps desconocidas" en ajustes
3. Abrir el archivo APK e instalar

## Solución de problemas

### Problemas comunes
1. **Java no encontrado**: Instalar Java JDK y configurar JAVA_HOME
2. **Android SDK no encontrado**: Instalar Android Studio y configurar ANDROID_HOME
3. **Error de sincronización**: Ejecutar `./gradlew clean` en el directorio android
4. **Problemas de permisos**: Verificar permisos de ejecución en gradlew

### Comandos útiles
```bash
# Limpiar proyecto
cd android && ./gradlew clean

# Reconstruir
cd android && ./gradlew assembleDebug

# Verificar dispositivos conectados
adb devices

# Ver logs del dispositivo
adb logcat
```

## Estructura del proyecto

```
frontend/
├── www/                 # Archivos web copiados aquí
├── android/             # Proyecto Android generado
│   ├── app/
│   │   ├── build/       # APKs generados aquí
│   │   └── src/
│   └── gradlew          # Script de construcción
├── capacitor.config.json # Configuración de Capacitor
└── build-apk.sh        # Script de construcción
```

## Próximos pasos

1. **Instalar requisitos** (Java, Android SDK)
2. **Actualizar IP** en el archivo de configuración
3. **Generar APK** usando el método preferido
4. **Probar en dispositivo** Android
5. **Ajustar configuración** según sea necesario

La aplicación está lista para ser empaquetada como APK y funcionará como una app nativa con acceso a tu backend local.