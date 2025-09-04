# COPAPI Android APK - Resumen de Configuración

## 📋 Estado del Proyecto
✅ **Proyecto completamente configurado para generar APK**

## 🔧 Entorno Configurado

### Java
- **Versión**: OpenJDK 17.0.9
- **Ubicación**: `/home/user/java/jdk-17.0.9+9`
- **Estado**: ✅ Instalado y configurado

### Android SDK
- **Componentes instalados**:
  - platform-tools (v36.0.0)
  - platforms;android-33
  - build-tools;33.0.1
- **Ubicación**: `/home/user/android-sdk`
- **Estado**: ✅ Instalado y configurado

### Proyecto Android
- **Ubicación**: `/home/user/copapi/frontend/android`
- **Nombre**: COPAPI
- **Package ID**: com.copapi.app
- **Backend**: https://5050-firebase-copapiv1-estable-1756860402898.cluster-r7kbxfo3fnev2vskbkhhphetq6.cloudworkstations.dev/api
- **Estado**: ✅ Configurado y sincronizado

## 📱 Estructura del Proyecto

```
/home/user/copapi/frontend/
├── web-pwd/                 # Archivos web de la app
│   ├── index.html
│   ├── favicon.ico
│   ├── css/
│   └── js/
├── android/                 # Proyecto Android generado
│   ├── app/
│   │   └── build/outputs/apk/  # APKs generados aquí
│   ├── local.properties     # Configuración SDK
│   ├── gradle.properties    # Configuración Java/Android
│   └── build.gradle         # Configuración compilación
├── capacitor.config.json    # Configuración Capacitor
└── build-apk-studio-recommended.sh  # Script de construcción
```

## 🚀 Cómo Generar el APK

### Método Recomendado: Android Studio

1. **Abrir Android Studio**
2. **Open an existing Android Studio project**
3. **Navegar a**: `/home/user/copapi/frontend/android`
4. **Esperar sincronización** de dependencias (puede tardar varios minutos)
5. **Build > Generate Signed Bundle / APK**
6. **Seleccionar APK > debug > Finish**

### Método Alternativo: Script

```bash
cd /home/user/copapi/frontend
./build-apk-studio-recommended.sh
```

## 📂 Ubicación del APK Generado

Una vez generado, el APK estará en:
```
/home/user/copapi/frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

## 🔍 Configuración Técnica

### Variables de Entorno
```bash
export JAVA_HOME=/home/user/java/jdk-17.0.9+9
export ANDROID_HOME=/home/user/android-sdk
export PATH=$PATH:$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
```

### Configuración Gradle
- **Java Version**: 17
- **Compile SDK**: 33
- **Target SDK**: 33
- **Min SDK**: 21 (predeterminado de Capacitor)

## 🌐 Configuración de la App

### Backend Configurado
- **URL**: https://5050-firebase-copapiv1-estable-1756860402898.cluster-r7kbxfo3fnev2vskbkhhphetq6.cloudworkstations.dev/api
- **Autenticación**: Texto plano (sin encriptación)
- **Conexión**: HTTPS

### Características de la App
- **Nombre**: COPAPI
- **Icono**: favicon.ico
- **WebView**: Capacitor
- **Permisos**: Internet (automático)

## 📱 Instalación en Dispositivo

### Usando ADB
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

### Manualmente
1. Copiar el APK al dispositivo
2. Habilitar "Instalación de apps desconocidas"
3. Abrir el archivo APK e instalar

## 🔧 Scripts Disponibles

### build-apk-studio-recommended.sh
Script completo que:
- ✅ Verifica e instala Java 17
- ✅ Verifica e instala Android SDK
- ✅ Configura el proyecto Android
- ✅ Sincroniza con Capacitor
- ✅ Proporciona instrucciones para Android Studio

### build-with-studio.sh
Script simple que:
- ✅ Sincroniza archivos web
- ✅ Sincroniza con Android
- ✅ Muestra instrucciones para Android Studio

## ⚠️ Notas Importantes

1. **Compatibilidad Java**: El proyecto usa Java 17, pero algunos módulos de Capacitor pueden requerir Java 21. Por eso se recomienda Android Studio.

2. **Dependencias**: La primera sincronización en Android Studio puede tardar varios minutos.

3. **Firma**: El APK generado es de debug (no firmado para producción).

4. **Backend**: La app está configurada para conectar al backend en Cloud Workstations.

## 🎯 Próximos Pasos

1. **Abrir Android Studio** y generar el APK
2. **Probar en dispositivo** Android
3. **Verificar conexión** con el backend
4. **Ajustar configuración** si es necesario

---
**Última actualización**: $(date)
**Estado**: ✅ Listo para generar APK