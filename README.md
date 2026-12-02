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
- `src/screens/`: pantallas organizadas por función en carpetas con vista, hook, estilos y export `index.ts`. Los archivos raíz `HomeScreen.tsx` y `LoginScreen.tsx` se conservan temporalmente para el `App.tsx` legacy.
- `src/components/`: componentes reutilizables y adaptadores temporales para las pantallas existentes.
- `src/hooks/`: estado compartido de autenticación.
- `src/storage/`: persistencia local y claves.
- `src/services/`: API y servicios de aplicación.
- `src/config/`, `src/theme/`, `src/types/`, `src/utils/`: configuración, tema, tipos y utilidades.

Ver el [diagrama de rutas y vistas](./docs/flujo-rutas-vistas.md) para el flujo de navegación y el inventario de rutas activas.

`App.tsx` e `index.js` se conservan temporalmente durante la migración. La entrada activa ya es `expo-router/entry`.
