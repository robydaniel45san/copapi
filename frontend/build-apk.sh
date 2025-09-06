#!/bin/bash

# Script para generar APK de COPAPI con Java 21
echo "=== COPAPI APK Build Script (Java 21) ==="
echo ""

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para mostrar errores
error() {
    echo -e "${RED}ERROR: $1${NC}"
    exit 1
}

# Función para mostrar éxito
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Función para mostrar información
info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Función para mostrar advertencias
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Verificar si estamos en el directorio correcto
if [ ! -f "capacitor.config.json" ]; then
    error "Ejecuta este script desde el directorio /home/user/copapi/frontend/"
fi

# Configurar variables de entorno
export JAVA_HOME=$HOME/java/jdk-21.0.5+11
export ANDROID_HOME=$HOME/android-sdk
export PATH=$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH

# Paso 1: Verificar Java 21
echo "Paso 1: Verificando Java 21..."
if [ ! -d "$JAVA_HOME" ]; then
    error "Java 21 no encontrado. Por favor instala Java 21 primero."
fi
success "Java 21 encontrado"

# Paso 2: Verificar Android SDK
echo "Paso 2: Verificando Android SDK..."
if [ ! -d "$ANDROID_HOME" ]; then
    error "Android SDK no encontrado. Por favor instala Android SDK primero."
fi
success "Android SDK encontrado"

# Paso 3: Sincronizar con Capacitor
echo "Paso 3: Sincronizando con Capacitor..."
if npx cap sync android; then
    success "Proyecto sincronizado"
else
    error "Falló la sincronización con Capacitor"
fi

# Paso 4: Generar APK
echo "Paso 4: Generando APK..."
cd android

if ./gradlew clean; then
    success "Proyecto limpiado"
else
    error "Falló la limpieza del proyecto"
fi

if ./gradlew assembleDebug; then
    success "APK generado exitosamente"
else
    error "Falló la generación del APK"
fi

# Paso 5: Verificar APK
echo "Paso 5: Verificando APK..."
if [ -f "app/build/outputs/apk/debug/app-debug.apk" ]; then
    APK_PATH=$(realpath app/build/outputs/apk/debug/app-debug.apk)
    APK_SIZE=$(du -h "$APK_PATH" | cut -f1)
    
    echo ""
    echo "🎉 ¡APK GENERADO EXITOSAMENTE! 🎉"
    echo ""
    echo "📁 Ubicación: $APK_PATH"
    echo "📏 Tamaño: $APK_SIZE"
    echo ""
    echo "📱 Para instalar en un dispositivo Android:"
    echo "   1. Conecta tu dispositivo via USB"
    echo "   2. Habilita 'Depuración USB' en opciones de desarrollador"
    echo "   3. Ejecuta: adb install '$APK_PATH'"
    echo ""
    echo "🔧 Configuración de la app:"
    echo "   • Nombre: COPAPI"
    echo "   • Package ID: com.copapi.app"
    echo "   • Backend: https://5050-firebase-copapiv1-estable-1756860402898.cluster-r7kbxfo3fnev2vskbkhhphetq6.cloudworkstations.dev/api"
    echo ""
    
    # Guardar información en un archivo de log
    echo "APK generado: $(date)" > ../apk-build.log
    echo "Ubicación: $APK_PATH" >> ../apk-build.log
    echo "Tamaño: $APK_SIZE" >> ../apk-build.log
    
    exit 0
else
    error "No se encontró el APK generado"
fi