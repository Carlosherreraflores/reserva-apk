# 🐚 Cabañas Guanaquero — App Móvil Android

Aplicación móvil Android desarrollada desde cero con **React Native (Expo + TypeScript)** para la administración de reservas de cabañas.

---

## 📱 Módulos y Funcionalidades

1. **🔔 Reservas Pendientes de Aprobación**:
   - Listado de solicitudes entrantes del bot de WhatsApp o panel web.
   - Contador de solicitudes en tiempo real.
   - Acciones rápidas: **Aprobar** (confirma la reserva en la base de datos) o **Rechazar**.
   - Acceso directo para **contactar por WhatsApp** o **Llamada telefónica** en un solo toque.

2. **📅 Calendario Interactivo de Ocupación**:
   - Vista mensual completa con indicador de cabañas ocupadas (colores y tonalidad de cada cabaña).
   - Filtro por cabaña individual o todas juntas.
   - Tocar cualquier día abre el **Detalle del Día** mostrando huéspedes con check-in, check-out o estadía activa.

3. **📋 Todas las Reservas**:
   - Buscador por nombre de huésped, teléfono o cabaña.
   - Filtro por estado: *Todas*, *Confirmadas*, *Pendientes*, *Canceladas*.

4. **➕ Nueva Reserva Directa**:
   - Formulario para registrar reservas recibidas telefónicamente o en persona.

5. **⚙️ Configuración del Servidor**:
   - Modal accesible desde la cabecera para configurar la IP del backend (ej: `http://192.168.1.50:3000/api` o dominio HTTPS) con botón de prueba de conexión en vivo.

---

## 🚀 Cómo Probar la App en tu Celular (En Vivo)

1. En la carpeta del proyecto, ejecuta:
   ```bash
   npm start
   ```
2. Aparecerá un **código QR** en la terminal.
3. En tu teléfono Android:
   - Descarga **Expo Go** desde Google Play Store.
   - Abre Expo Go y escanea el código QR.
4. La aplicación cargará de inmediato en tu celular con cambios en tiempo real.

---

## 📦 Cómo Generar el archivo `.apk` para Android

### Opción A: Compilación en la Nube con EAS (Recomendada - No requiere Android Studio)

1. Instala el CLI de EAS si no lo tienes:
   ```bash
   npm install -g eas-cli
   ```
2. Inicia sesión en tu cuenta de Expo (gratuita):
   ```bash
   npx eas login
   ```
3. Genera el APK:
   ```bash
   npx eas build -p android --profile preview
   ```
4. Al terminar, la terminal te dará el enlace directo para descargar el archivo `.apk` e instalarlo en cualquier teléfono Android.

---

### Opción B: Compilación Local con Gradle (Requiere Android Studio y Java JDK)

1. Generar la carpeta nativa de Android:
   ```bash
   npx expo prebuild --platform android
   ```
2. Compilar el APK con Gradle:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
3. El archivo APK se encontrará en:
   `android/app/build/outputs/apk/release/app-release.apk`

