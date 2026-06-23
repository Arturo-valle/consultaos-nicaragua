# ConsultaOS Nicaragua 🏥

Plataforma médica digital para Nicaragua — buscá médicos verificados, agendá citas y gestioná tu salud desde tu celular.

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + TypeScript 6 |
| Build | Vite 8 |
| Estilos | TailwindCSS v4 + shadcn/ui |
| Routing | React Router v7 |
| Charts | Recharts |
| Icons | Lucide React |
| Deployment | Cloudflare Pages |
| API | Cloudflare Workers |

## Setup

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev          # → http://localhost:5173

# Build
npm run build        # Output en dist/

# Preview build local
npm run preview
```

## Variables de entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `VITE_API_URL` | URL base de la API | `http://localhost:8787/api` |

En producción: `https://consultaos-api.el-molino.workers.dev/api`

## Estructura de directorios

```
src/
├── components/
│   ├── layout/          # Headers, footers, sidebars, breadcrumbs
│   ├── ui/              # Componentes base (button, card, dialog, etc.)
│   ├── ErrorBoundary.tsx
│   └── ProtectedRoute.tsx
├── data/
│   ├── types.ts         # Interfaces TypeScript (Doctor, Patient, etc.)
│   ├── mock-doctors.ts  # Datos mock de respaldo
│   └── mock-patients.ts
├── lib/
│   ├── api.ts           # Cliente API tipado
│   ├── auth-context.tsx # Context de autenticación
│   ├── hooks.ts         # useApi, useMutation
│   └── utils.ts         # Formatters, helpers
├── pages/
│   ├── auth/            # Login, Registro
│   ├── public/          # Landing, Directorio, Perfil médico, Artículos, FAQ
│   ├── patient/         # Dashboard, Citas, Pre-registro, Documentos, Familiares
│   ├── doctor/          # Dashboard, Agenda, Pacientes, Consulta, Finanzas, Perfil
│   └── admin/           # Dashboard, Médicos, Especialidades, Contenido, Reseñas, Planes, Auditoría
├── App.tsx              # Router principal con lazy loading
├── main.tsx             # Entry point
└── index.css            # Design system + tema
```

## Portales

| Portal | Ruta | Roles |
|--------|------|-------|
| Público | `/`, `/medicos`, `/especialidades`, `/articulos`, `/faq` | Todos |
| Auth | `/login`, `/registro` | No autenticados |
| Paciente | `/app/paciente/*` | patient, doctor, admin |
| Médico | `/app/doctor/*` | doctor, admin |
| Admin | `/app/admin/*` | admin |

## Convenciones

- **Idioma:** toda la UI en español nicaragüense
- **Moneda:** `C$` (Córdobas) con locale `es-NI`
- **Timezone:** `America/Managua` (CST, UTC-6)
- **Fuentes:** Plus Jakarta Sans (headings) + Inter (body) + Geist Variable (shadcn)
- **Color primario:** `#0E7C6B` (verde médico)

## Roadmap

- [x] Auth (login, registro, role guards)
- [x] Lazy loading de páginas
- [x] Páginas públicas conectadas a API (con fallback mock)
- [x] Formularios controlados en portal médico
- [x] ConfirmDialog reemplaza window.prompt en admin
- [x] Páginas legales (Términos, Privacidad, Contacto, FAQ)
- [ ] Tests (Vitest + React Testing Library)
- [ ] Error boundaries por sección
- [ ] Consolidar layouts duplicados en PortalLayout
- [ ] Upload de documentos
- [ ] Grabación de audio en consultas
- [ ] PWA (service worker, offline)
