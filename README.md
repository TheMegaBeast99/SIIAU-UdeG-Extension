# SIIAU UdeG · Portal Inteligente y Horarios

Extensión de Chrome (Manifest V3) que rediseña el **SIIAU de la Universidad de Guadalajara** y le agrega herramientas útiles: pantalla de inicio con tu horario y resumen académico, creador de horarios, cuenta regresiva para tu registro y más.

> **Aviso:** proyecto independiente, **no oficial** y sin relación con la Universidad de Guadalajara. SIIAU es propiedad de la UdeG.

## Características

### Inicio
- Ciclo actual (con ciclos extrapolados), resumen académico, horario y boleta.
- Selección automática de tu primera carrera; puedes cambiarla y la elección se guarda.
- Bloque "Información del portal" rediseñado.
- Tarjetas de **Registro de materias** y **Registro de movilidad** con cuenta regresiva.

### Horarios
- **Horario actual** con cuadrícula limpia: sin sábado si no hay clases, solo las horas con materias y bloques con nombre y aula.
- Clases virtuales fuera de la cuadrícula.
- **Creador de horarios** con opciones de priorización: salir antes, entrar tarde, menos horas muertas y días libres.
- Centro universitario y carrera propios por defecto.

### Registro y agenda
- Páginas de **Registro** y **Agenda de registro** rediseñadas: estado, centro, ciclo, inicio, término y cuenta regresiva.
- Recarga automática cada 5 s mientras tu agenda esté abierta y el formulario aún no cargue.
- Autorrelleno de NRC (máx. 10) desde tu horario favorito.

### Catálogo, Oferta y avisos
- **Catálogo de materias** con buscador, filtros por tipo y calificación, y resaltado de filas.
- Tooltips con tipo, acreditación y prerrequisitos.
- **Oferta** rediseñada.

### Otras páginas
- **Correo Office365** y **Correo Google** con credenciales claras.
- Menú lateral con secciones desplegables y barra superior moderna.
- Diseño adaptable a móvil.
- Botón **Salir** que te lleva al Portal SIIAU y cierra la sesión automáticamente.
- Botón "Cambio NIP" oculto (por ahora no funciona).
- Asistente informativo de **Darse de baja** (pasos, enlaces por centro y documentación habitual).

## Instalación

Existen dos métodos para instalar la extensión.

### Opción 1. Desde el archivo CRX

1. Descarga el archivo `.crx` correspondiente a la versión que quieras instalar desde [Releases](https://github.com/TheMegaBeast99/SIIAU-UdeG-Extension/releases).
2. Abre `chrome://extensions` en Chrome.
3. Activa **Modo de desarrollador**.
4. Intenta arrastrar el archivo `.crx` a la página de extensiones.
5. Si el navegador permite la instalación, confirma la operación.

> **Importante:** Chrome restringe la instalación de extensiones CRX distribuidas fuera de Chrome Web Store. Dependiendo de la versión, configuración y políticas del navegador, puede rechazar el archivo. En ese caso, utiliza el método de instalación sin empaquetar.

### Opción 2. Desde el código fuente

1. Descarga este repositorio mediante **Code → Download ZIP** y descomprímelo, o clónalo:

   ```bash
   git clone https://github.com/TheMegaBeast99/SIIAU-UdeG-Extension.git
   ```

2. Abre `chrome://extensions` en Chrome, Edge, Brave u otro navegador basado en Chromium.
3. Activa **Modo de desarrollador**.
4. Pulsa **Cargar descomprimida** y elige la carpeta `SIIAU-UdeG-Extension/` (la que contiene `manifest.json`).
5. Entra a SIIAU. La extensión se aplica sola.

Al actualizar los archivos, pulsa el botón de recargar de la extensión en `chrome://extensions` y refresca SIIAU.

### Opción 3. Instalación en dispositivos móviles (Android)

Para utilizar la extensión en un dispositivo móvil Android, se recomienda **[Quetta Browser](https://www.quetta.net/)**, un navegador que admite extensiones de Chromium.

1. Instala Quetta Browser desde su sitio oficial o desde Google Play.
2. Abre el navegador y accede a su apartado de extensiones.
3. Busca la opción para instalar extensiones externas o cargar una extensión, según las funciones disponibles en tu versión.
4. Si está disponible, instala la extensión SIIAU UdeG y concede los permisos necesarios.
5. Accede a SIIAU desde Quetta para utilizar sus funcionalidades.

> **Nota:** La compatibilidad de las extensiones puede variar según la versión del navegador y del dispositivo. Algunas funciones de la extensión podrían no comportarse exactamente igual que en Chrome para escritorio.

**Navegador recomendado:** [Quetta Browser](https://www.quetta.net/).
## Estructura

```text
SIIAU-UdeG-Extension/
├── manifest.json          # Configuración de la extensión (MV3)
├── early.js               # Marca el tipo de página al inicio para evitar parpadeos
├── content.js             # Barra superior, menú, inicio, horarios y creador de horarios
├── extras.js              # Catálogo, tooltips, registro y agenda, Oferta, NSS, correos y cierre de sesión
├── background.js          # Service worker
├── siiau-theme.css        # Tema visual
├── programas_udeg.json    # Datos de programas de estudio
├── icons/                 # Íconos de la extensión (16, 32, 48 y 128 px)
├── README.md              # Documentación del proyecto
└── LICENSE                # Licencia MIT
```

> Los scripts se cargan en este orden: `early.js` (al inicio de la página), luego `content.js` y `extras.js`. `extras.js` depende de `content.js`.

## Privacidad y permisos

- Permiso `storage`: guarda localmente tu carrera elegida, horarios favoritos y cachés (catálogo, agenda).
- Acceso solo a `*.siiau.udg.mx`.
- No hay servidores propios, analíticas ni envío de datos a terceros. Todo se queda en tu navegador.

## Limitaciones

- SIIAU puede cambiar su HTML sin aviso, lo que puede romper algunas funciones.
- Si una página no coincide con el formato esperado, la extensión deja el diseño original.
- Verifica siempre fechas, NRC y trámites directamente en SIIAU y en tu centro universitario.

## Contribuir

Los *issues* y *pull requests* son bienvenidos.

Si reportas un error, incluye la página de SIIAU afectada y, de ser posible, una captura (sin datos personales).

## Licencia

Este proyecto está distribuido bajo la **Licencia MIT**.

Puedes consultar los términos completos en el archivo [`LICENSE`](LICENSE).