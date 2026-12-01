GPS Fleet Monitor

Prototipo funcional de un Sistema de Monitoreo y Telemetría de Flotas GPS desarrollado como prueba técnica para el rol de Junior Fullstack Developer.

El sistema ingesta coordenadas GPS vía API REST, determina en tiempo real el estado operativo de cada vehículo (En movimiento, Detenido o Sin señal) y los visualiza en un panel web interactivo con actualización automática.

Video de Sustentación

Enlace al video: https://youtu.be/Rwz5xQdq0Dw?si=iwThqRGzTFx2hlCj

Cómo ejecutar el proyecto localmente

Requisitos previos

Deno (v2.x o superior)

Node.js (v20 o superior) y npm

Ejecución (3 comandos)

Abre tres terminales en la raíz del repositorio (gps-fleet-monitor/) y ejecuta:

Iniciar el Backend (API REST en http://localhost:8000):

cd backend && deno task dev


Iniciar el Simulador de Telemetría GPS:

cd simulator && deno task start


Iniciar el Frontend (Panel Web en http://localhost:5173):

cd frontend && npm install && npm run dev


(Opcional) Para ejecutar las pruebas unitarias y de integración del backend:

cd backend && deno task test


Arquitectura y Decisiones Técnicas

El proyecto está organizado como un monorepo con tres módulos independientes (backend/, frontend/ y simulator/), facilitando la revisión y ejecución local sin configuraciones complejas.

1. Backend (Deno + TypeScript + Hono)

Se aplicó una arquitectura en capas inspirada en Clean Architecture y Diseño Orientado al Dominio (DDD), manteniendo la simplicidad adecuada para el alcance del proyecto:

Dominio (src/domain/): Contiene el núcleo del negocio sin dependencias de frameworks ni de HTTP.

GpsCoordinate (Value Object): Encapsula e inmutabiliza las coordenadas, garantizando que siempre cumplan las invariantes de latitud [-90, 90] y longitud [-180, 180].

Vehicle (Entity): Modela la identidad del vehículo y encapsula la lógica temporal de estados (En movimiento, Detenido, Sin señal). Se separaron dos marcas de tiempo internas (lastTimestamp para detectar pérdida de señal > 2 min y lastMovedAt para detectar quietud > 1 min) y se inyecta el reloj now en getStatus(now) para que las pruebas unitarias sean 100% deterministas.

VehicleRepository (Interface): Define el contrato de persistencia desacoplado de la tecnología de almacenamiento.

Aplicación (src/application/): Orquesta los casos de uso (VehicleTelemetryService) y valida el formato estricto ISO 8601 de las fechas.

Infraestructura (src/infrastructure/): Implementa InMemoryVehicleRepository usando un Map en memoria, permitiendo migrar en el futuro a PostgreSQL o Redis sin modificar la lógica de negocio.

Presentación (src/presentation/): Controladores y rutas en Hono con manejo centralizado de errores (400 Bad Request para datos inválidos, 404 Not Found para recursos inexistentes) y CORS habilitado.

2. Frontend (React + TypeScript + Tailwind CSS + Leaflet)

Se separó la lógica de red y temporizadores en un Custom Hook (useVehiclesPolling) que consulta GET /vehicles cada 5 segundos y actualiza un contador de última sincronización cada segundo.

Para el mapa (FleetMap), se integró Leaflet directamente mediante useRef y L.LayerGroup con marcadores circulares coloreados según el estado del vehículo, evitando conflictos de compatibilidad entre wrappers de terceros y React 19, así como problemas de carga de iconos estáticos en Vite.

3. Simulador (Deno + TypeScript)

Script independiente que simula 3 vehículos (VH-001 en movimiento constante, VH-002 estacionado en la misma coordenada para activar el estado Detenido tras 60s, y VH-003 que deja de transmitir para activar Sin señal tras 120s), enviando lecturas cada 4 segundos e inyectando aproximadamente un 10% de solicitudes inválidas para validar la resiliencia de la API.

Pregunta de Reflexión: Consistencia entre Caché (Redis) y Base de Datos

Pregunta: Si en un sistema real existiera tanto un caché (Redis) como una base de datos persistente, ¿qué deberías garantizar al eliminar un vehículo para evitar inconsistencias entre ambos?

Respuesta:

Al eliminar un vehículo en un sistema híbrido con Redis (caché) y una Base de Datos persistente, el riesgo principal es que ambos almacenes queden desincronizados (por ejemplo, que el vehículo se borre de la base de datos pero siga apareciendo en Redis como "fantasma", o que una lectura concurrente vuelva a poblar el caché con un dato que estaba a punto de borrarse).

Para evitarlo, se deben garantizar tres principios:

Orden correcto de eliminación (Database First + Cache Invalidation): Primero se debe ejecutar y confirmar la eliminación en la base de datos persistente (que es la fuente única de verdad) y, inmediatamente después, eliminar la clave correspondiente en Redis (DEL vehicle:{id}). Si se borrara primero Redis y fallara la base de datos, el siguiente GET volvería a leer el registro vivo de la base de datos y lo reescribiría en caché.

Idempotencia y reintentos en la invalidación: Si la eliminación en la base de datos tiene éxito pero falla la conexión con Redis en ese milisegundo, el sistema debe contar con un mecanismo de reintento (por ejemplo, mediante una cola de eventos o outbox pattern) o un TTL (Time-To-Live) corto en las claves de Redis para garantizar consistencia eventual y evitar datos obsoletos permanentes.

Control de concurrencia (evitar condiciones de carrera): Si un usuario consulta GET /vehicles/:id justo mientras otro ejecuta DELETE /vehicles/:id, la lectura podría leer el dato antes del DELETE y guardarlo en Redis después de que el DELETE limpió el caché. Esto se mitiga usando transacciones, bloqueos ligeros por ID o invalidación diferida (delayed double delete).

Reporte de IA

Durante el desarrollo utilicé inteligencia artificial como herramienta de apoyo y aprendizaje, manteniendo siempre el control sobre las decisiones de arquitectura y validando cada bloque de código antes de integrarlo.

1. ¿Qué herramientas de IA usaste?

Gemini: Utilizada como asistente técnico de arquitectura, revisión de código y tutoría para aplicar principios de Programación Orientada a Objetos (POO) y TypeScript en Deno y React.

2. ¿Para qué tareas específicas te apoyaste en la IA?

Diseño de dominio y POO: Definí desde el inicio el uso de una arquitectura limpia con separación de responsabilidades, el uso de Value Objects (GpsCoordinate) y Entities (Vehicle), y la IA me ayudó a estructurar las invariantes, los tipos estrictos en TypeScript y las pruebas unitarias con Deno.test.

Generación de código base y boilerplates: Aceleré la configuración inicial de rutas/controladores en Hono, el componente de listado en Tailwind CSS y la estructura base de pruebas de endpoints.

Depuración y contraste de alternativas: Contrasté opciones para integrar Leaflet en React sin depender de librerías desactualizadas.

3. ¿Qué error de la IA encontraste y cómo lo corregiste?

Detecté y corregí dos problemas concretos en las sugerencias generadas por la IA:

Error en tiempo de ejecución con useRef en el componente del mapa (FleetMap.tsx):

El problema: La primera implementación generada por la IA intentaba gestionar un Map de marcadores dentro de useRef manipulando .entries() directamente en el ciclo de renderizado/efectos, lo que provocó un TypeError en React 19 al intentar acceder a propiedades sobre una referencia no inicializada/mutada en modo estricto.

La corrección: Rediseñé la sincronización del mapa utilizando L.LayerGroup nativo de Leaflet (markersLayer.clearLayers()), simplificando el ciclo de vida del componente y eliminando la necesidad de mantener un estado paralelo de marcadores en memoria.

Sobreingeniería en el simulador GPS (simulator/src/main.ts):

El problema: La IA propuso inicialmente una máquina de estados compleja con múltiples temporizadores individuales por vehículo y transiciones dinámicas que hacían el script difícil de leer y mantener para el alcance de la prueba.

La corrección: Solicité simplificar el diseño y lo reestructuramos en un único bucle setInterval cada 4 segundos con roles claros por vehículo (MOVING, STOPPED, SIGNAL_LOSS), logrando el mismo resultado funcional con la mitad de código y mucha mayor claridad.
