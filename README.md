# NaturMD

Aplicación móvil y web desarrollada con Expo SDK 54, React Native y TypeScript.

## Desarrollo

```bash
npm install
npx expo start
```

## Estructura

- La ruta raíz muestra Home antes del acceso; la consulta lleva a Login cuando no hay sesión.
- `app/`: rutas y layouts de Expo Router.
  - `(auth)/`: acceso y registro.
  - `(tabs)/`: Inicio y Perfil.
  - `(app)/`: flujos de salud que requieren sesión.
- `src/screens/`: pantallas organizadas por función en carpetas con vista, hook, estilos y export `index.ts`. Las validaciones se organizan en `src/validations/`, con archivos separados para autenticación, login y registro. `src/api/errorMessages.ts` contiene utilidades compartidas para extraer mensajes de error del backend. Los archivos raíz `HomeScreen.tsx` y `LoginScreen.tsx` se conservan temporalmente para el `App.tsx` legacy.
- `src/components/`: componentes reutilizables y adaptadores temporales para las pantallas existentes.
- `src/hooks/`: estado compartido de autenticación.
- `src/interfaces/`: contratos de objetos para solicitudes y respuestas de dominio/API.
- `src/storage/`: persistencia local y claves.
- `src/services/`: servicios en TypeScript para la API y la lógica de aplicación; sus contratos están en `src/interfaces/` y los tipos genéricos en `src/types/`.
- `src/utils/logger.ts`: utilidad disponible para registrar errores en el archivo privado `logs/app.log` en plataformas nativas, con un límite de 1 MiB. Los servicios actualmente reportan los errores con `console.error`.
- `src/config/`, `src/theme/`, `src/types/`, `src/utils/`: configuración, tema, tipos genéricos/utilitarios y utilidades.

Ver el [diagrama de rutas y vistas](./docs/flujo-rutas-vistas.md) para el flujo de navegación y el inventario de rutas activas.

`App.tsx` e `index.js` se conservan temporalmente durante la migración. La entrada activa ya es `expo-router/entry`.
