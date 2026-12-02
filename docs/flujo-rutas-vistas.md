# Flujo de rutas y vistas

Este diagrama describe las rutas activas de Expo Router y las transiciones principales entre vistas. Los grupos entre paréntesis (`(auth)`, `(tabs)` y `(app)`) organizan archivos, pero no forman parte de la URL pública.

## Diagrama de actividad

```mermaid
flowchart TD
  START((Inicio)) --> ROOT["/ · Home<br/>Presenta la app y la consulta"]
  TAB_HOME["/home · Home en pestaña<br/>Acceso de inicio para usuarios autenticados"] --> HOME["Vista Home<br/>Muestra el resumen y permite comenzar"]
  ROOT --> HOME

  HOME -->|Iniciar consulta| SESSION{"¿Hay sesión activa?<br/>Determina el siguiente destino"}
  SESSION -->|No| LOGIN["/login · Login<br/>Permite iniciar sesión o registrarse"]
  SESSION -->|Sí| PROFILE_SETUP["/ProfileSetup · Perfil<br/>Completa o confirma datos personales"]
  LOGIN -->|Login o registro correcto| PROFILE_SETUP
  HOME -->|Abrir el resumen, si hay plan| HOY["/Hoy · Hoy<br/>Muestra tareas y avance del día"]

  PROFILE_SETUP --> HAS_DIAGNOSIS["/HasDiagnosis · Diagnóstico<br/>Pregunta si conoce un diagnóstico"]
  HAS_DIAGNOSIS -->|Sí| SELECT_DIAGNOSIS["/SelectDiagnosis · Seleccionar diagnóstico<br/>Registra los diagnósticos conocidos"]
  HAS_DIAGNOSIS -->|No| HAS_SYMPTOMS["/HasSymptoms · Síntomas<br/>Pregunta si presenta síntomas"]
  SELECT_DIAGNOSIS --> HAS_SYMPTOMS

  HAS_SYMPTOMS -->|Sí| SELECT_SYMPTOMS["/SelectSymptoms · Seleccionar síntomas<br/>Registra los síntomas relevantes"]
  HAS_SYMPTOMS -->|No| HAS_LABS["/HasLabs · Laboratorios<br/>Pregunta si tiene análisis disponibles"]
  SELECT_SYMPTOMS --> HAS_LABS

  HAS_LABS -->|Sí| LAB_VALUES["/LabValues · Valores de laboratorio<br/>Captura valores o adjunta resultados"]
  HAS_LABS -->|No| HABITS["/Habits · Hábitos<br/>Registra hábitos de vida"]
  LAB_VALUES --> HABITS
  HABITS --> MENTAL_RISK["/MentalRisk · Bienestar emocional<br/>Recopila factores de salud mental"]
  MENTAL_RISK --> ANALYZING["/Analyzing · Análisis<br/>Prepara la evaluación y recomendación"]
  ANALYZING -->|Al terminar el análisis| RECIPE_RESULT["/RecipeResult · Recomendación<br/>Presenta resultados personalizados"]

  RECIPE_RESULT -->|Seguir recomendación día a día| START_PLAN["/EmpezarPlan · Configurar plan<br/>Define horarios y recordatorios"]
  START_PLAN -->|Guardar nuevo plan| HOY
  START_PLAN -->|Guardar cambios| HOY
  RECIPE_RESULT -->|Ver Mi plan| MI_PLAN["/MiPlan · Mis planes<br/>Consulta recomendaciones guardadas"]
  RECIPE_RESULT -->|Plan en curso| HOY
  RECIPE_RESULT -->|Volver al inicio| HOME

  HOY -->|Ver plan completo| RECIPE_RESULT
  HOY -->|Cambiar horarios| START_PLAN
  MI_PLAN -->|Abrir plan en curso| HOY
  MI_PLAN -->|Iniciar consulta| PROFILE_SETUP
  MI_PLAN -->|Sesión vencida| LOGIN

  TAB_PROFILE["/profile · pestaña Perfil<br/>Entrada de cuenta"] --> MI_DATA["Vista MiData<br/>Consulta datos y administra la cuenta"]
  APP_MI_DATA["/MiData · Datos<br/>Acceso desde la navegación inferior"] --> MI_DATA
  PROFILE_SETUP -->|Navegación inferior: Mi plan| MI_PLAN
  PROFILE_SETUP -->|Navegación inferior: Mi data| MI_DATA
  HOY -->|Navegación inferior: Mi plan| MI_PLAN
  HOY -->|Navegación inferior: Mi data| MI_DATA
  MI_PLAN -->|Navegación inferior: Mi data| MI_DATA
  MI_DATA -->|Cerrar sesión o eliminar cuenta| HOME
  MI_DATA -->|Sesión no válida| LOGIN

  classDef entry fill:#E8F1FF,stroke:#2563EB,stroke-width:2px,color:#172554;
  classDef decision fill:#FFF4CC,stroke:#D97706,stroke-width:2px,color:#422006;
  classDef intake fill:#E8F7EE,stroke:#16A34A,stroke-width:1.5px,color:#14532D;
  classDef process fill:#F2EAFE,stroke:#7C3AED,stroke-width:1.5px,color:#3B0764;
  classDef followup fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#082F49;
  classDef account fill:#FCE7F3,stroke:#DB2777,stroke-width:1.5px,color:#500724;
  class START,ROOT,TAB_HOME,HOME,LOGIN entry;
  class SESSION,HAS_DIAGNOSIS,HAS_SYMPTOMS,HAS_LABS decision;
  class PROFILE_SETUP,SELECT_DIAGNOSIS,SELECT_SYMPTOMS,LAB_VALUES,HABITS,MENTAL_RISK intake;
  class ANALYZING,RECIPE_RESULT process;
  class START_PLAN,HOY,MI_PLAN followup;
  class TAB_PROFILE,APP_MI_DATA,MI_DATA account;
```

**Colores:** azul = entrada y acceso; amarillo = decisión; verde = captura de información; violeta = análisis y resultado; celeste = plan y seguimiento; rosa = cuenta.

## Rutas registradas

| Grupo | Archivo de ruta | URL pública | Vista | Concepto |
|---|---|---|---|---|
| Raíz | `app/index.tsx` | `/` | `src/screens/Home` | Inicio público y acceso a la consulta |
| `(auth)` | `app/(auth)/login.tsx` | `/login` | `src/screens/Login` | Inicio de sesión y registro |
| `(tabs)` | `app/(tabs)/home.tsx` | `/home` | `src/screens/Home` | Inicio para usuarios autenticados |
| `(tabs)` | `app/(tabs)/profile.tsx` | `/profile` | `src/screens/MiData` | Perfil y datos de cuenta |
| `(app)` | `app/(app)/ProfileSetup.tsx` | `/ProfileSetup` | `src/screens/ProfileSetup` | Datos físicos y perfil |
| `(app)` | `app/(app)/HasDiagnosis.tsx` | `/HasDiagnosis` | `src/screens/HasDiagnosis` | Confirma antecedentes de diagnóstico |
| `(app)` | `app/(app)/SelectDiagnosis.tsx` | `/SelectDiagnosis` | `src/screens/SelectDiagnosis` | Selecciona diagnósticos |
| `(app)` | `app/(app)/HasSymptoms.tsx` | `/HasSymptoms` | `src/screens/HasSymptoms` | Confirma síntomas actuales |
| `(app)` | `app/(app)/SelectSymptoms.tsx` | `/SelectSymptoms` | `src/screens/SelectSymptoms` | Selecciona síntomas |
| `(app)` | `app/(app)/HasLabs.tsx` | `/HasLabs` | `src/screens/HasLabs` | Confirma análisis disponibles |
| `(app)` | `app/(app)/LabValues.tsx` | `/LabValues` | `src/screens/LabValues` | Captura resultados de laboratorio |
| `(app)` | `app/(app)/Habits.tsx` | `/Habits` | `src/screens/Habits` | Registra hábitos de vida |
| `(app)` | `app/(app)/MentalRisk.tsx` | `/MentalRisk` | `src/screens/MentalRisk` | Explora factores de bienestar emocional |
| `(app)` | `app/(app)/Analyzing.tsx` | `/Analyzing` | `src/screens/Analyzing` | Procesa la información recopilada |
| `(app)` | `app/(app)/RecipeResult.tsx` | `/RecipeResult` | `src/screens/RecipeResult` | Muestra recomendaciones personalizadas |
| `(app)` | `app/(app)/EmpezarPlan.tsx` | `/EmpezarPlan` | `src/screens/EmpezarPlan` | Configura horarios del plan diario |
| `(app)` | `app/(app)/Hoy.tsx` | `/Hoy` | `src/screens/Hoy` | Marca tareas y progreso de hoy |
| `(app)` | `app/(app)/MiPlan.tsx` | `/MiPlan` | `src/screens/MiPlan` | Consulta planes guardados |
| `(app)` | `app/(app)/MiData.tsx` | `/MiData` | `src/screens/MiData` | Administra perfil y cuenta |

## Protección de sesión

`app/(tabs)/_layout.tsx` y `app/(app)/_layout.tsx` envuelven sus rutas con `SessionGuard`: mientras carga la sesión se muestra un indicador; si ocurre un error se ofrece reintentar; si no hay sesión se redirige a `/login`. La ruta raíz `/` y la ruta `/login` son públicas.

`Home` se reutiliza en `/` y `/home`. `MiData` se reutiliza en `/profile` y `/MiData`; por eso aparecen dos entradas para cada una en la tabla. El grupo `(app)` contiene 15 rutas protegidas.

El diagrama cubre las rutas activas de Expo Router. La carpeta `src/screens/Diagnosis` no tiene una ruta registrada actualmente, y `App.tsx` se mantiene como entrada legacy durante la migración.
