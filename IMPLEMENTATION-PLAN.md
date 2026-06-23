# ConsultaOS Nicaragua — Plan de Implementación

**Fecha:** 23 junio 2026
**Baseline:** Audit re-validado el 23/06/2026 — sin cambios desde audit anterior
**Stack:** React 19 + Vite 8 + TypeScript 6 + TailwindCSS v4 + shadcn
**URL live:** consultaos-nicaragua.pages.dev
**API:** consultaos-api.el-molino.workers.dev

---

## RESUMEN EJECUTIVO

| Categoría | Score | Meta |
|-----------|-------|------|
| Auth / Seguridad | 2/10 | → 8/10 |
| Data Layer | 4/10 | → 8/10 |
| Type Safety | 4/10 | → 8/10 |
| Arquitectura | 5/10 | → 7/10 |
| Routing | 5/10 | → 8/10 |
| Code Quality | 6/10 | → 8/10 |
| Accesibilidad | 5/10 | → 7/10 |
| UX Polish | 6/10 | → 8/10 |
| SEO | 6/10 | → 8/10 |
| Documentación | 2/10 | → 6/10 |
| **Overall** | **4.5/10** | **→ 7.5/10** |

---

## FASE 0 — CRÍTICO: Auth y Acceso (3-4 días)

> Sin esto, el 70% de la app (los 3 portales) es inaccesible en producción.

### T0.1 — Crear LoginPage y RegisterPage
**Archivos nuevos:**
- `src/pages/auth/LoginPage.tsx`
- `src/pages/auth/RegisterPage.tsx`

**LoginPage:**
- Formulario: email + password
- Botón "Iniciar Sesión" → `api.login(email, password)` → redirect según `user.role`
- Link a "Crear cuenta" → `/registro`
- Link a "¿Olvidaste tu contraseña?" (futuro)
- Error state: credenciales inválidas
- Loading state en botón

**RegisterPage:**
- Formulario: nombre completo, email, teléfono, password, confirmar password
- Selector de rol: "Paciente" / "Médico" (default: paciente)
- Si elige "Médico": campos adicionales aparecen (especialidad, código MINSA)
- Botón "Crear cuenta" → `api.register(data)` → redirect según rol
- Link a "Ya tengo cuenta" → `/login`
- Validación client-side: email formato, password mínimo 8 chars, passwords coinciden

**Rutas en App.tsx:**
```tsx
<Route path="/login" element={<LoginPage />} />
<Route path="/registro" element={<RegisterPage />} />
```

**Cambios en PublicHeader.tsx:**
- "Iniciar Sesión" → `/login` (no `/app/paciente`)
- "Soy Médico" → `/registro?role=doctor`

### T0.2 — Role-Based Route Guards
**Archivo:** `src/lib/auth-context.tsx` + los 3 layouts

**Patrón a implementar:**
```tsx
// Nuevo componente ProtectedRoute
function ProtectedRoute({ children, allowedRoles }: { children: ReactNode, allowedRoles: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
```

**Cambios en cada layout:**
- `PatientLayout.tsx`: wrap con `<ProtectedRoute allowedRoles={['patient', 'admin']}>`
- `DoctorLayout.tsx`: wrap con `<ProtectedRoute allowedRoles={['doctor', 'admin']}>`
- `AdminLayout.tsx`: wrap con `<ProtectedRoute allowedRoles={['admin']}>`

**Redirect post-login según rol:**
- `patient` → `/app/paciente`
- `doctor` → `/app/doctor`
- `admin` → `/app/admin`

### T0.3 — Post-Login Redirect
**Archivo:** `src/pages/auth/LoginPage.tsx`

```tsx
const roleRedirects: Record<string, string> = {
  patient: '/app/paciente',
  doctor: '/app/doctor',
  admin: '/app/admin',
};
navigate(roleRedirects[user.role] || '/');
```

### T0.4 — Logout Flow
**Archivo:** `src/components/layout/*Layout.tsx` (los 3)

- Botón "Cerrar sesión" ya existe → asegurar que `logout()` limpia token + redirige a `/login`
- Agregar confirmación: "¿Seguro que querés cerrar sesión?"

---

## FASE 1 — CONECTAR DATOS REALES (4-5 días)

> Las páginas públicas son 100% mock data. Los portales tienen stubs.

### T1.1 — API Client: Tipar todas las respuestas
**Archivo:** `src/lib/api.ts`

**Cambio:** Reemplazar todos los `any` con tipos de `types.ts`.

```typescript
// ANTES
async getDoctors(params?: Record<string, string>) {
  return this.request<any[]>("GET", `/public/doctors${qs}`);
}

// DESPUÉS
async getDoctors(params?: Record<string, string>) {
  return this.request<Doctor[]>("GET", `/public/doctors${qs}`);
}
```

**Mapeo completo:**
| Método | Tipo actual | Tipo correcto |
|--------|------------|---------------|
| `me()` | `any` | `{ user: User }` |
| `getSpecialties()` | `any[]` | `Specialty[]` |
| `getDoctors()` | `any[]` | `Doctor[]` |
| `getDoctor(slug)` | `any` | `Doctor` |
| `getPublicDoctorAvailability(id)` | `any[]` | `AvailabilitySlot[]` |
| `getArticles()` | `any[]` | `ContentPost[]` |
| `getArticle(slug)` | `any` | `ContentPost` |
| `getPatientDashboard()` | `any` | `PatientDashboard` (nuevo tipo) |
| `getPatientAppointments()` | `any[]` | `Appointment[]` |
| `getDoctorDashboard()` | `any` | `DoctorDashboard` (nuevo tipo) |
| `getDoctorProfile()` | `any` | `Doctor` |
| `getFinanceSummary()` | `any` | `FinanceSummary` |
| ... | ... | ... |

**También tipar los parámetros de entrada:**
```typescript
// ANTES
async createAppointment(data: any) { ... }
// DESPUÉS
async createAppointment(data: CreateAppointmentPayload) { ... }
```

**Nuevos tipos necesarios en `types.ts`:**
- `PatientDashboard { upcomingAppointments, recentDocuments, notifications }`
- `DoctorDashboard { todayAppointments, pendingPayments, stats }`
- `CreateAppointmentPayload { doctorId, serviceId, dateTime, modality }`
- `AvailabilitySlot { dayOfWeek, startTime, endTime, isActive }`

### T1.2 — LandingPage: Conectar a API
**Archivo:** `src/pages/public/LandingPage.tsx`

**Cambios:**
1. Reemplazar `import { specialties, doctors, reviews } from '@/data/mock-doctors'` con llamadas API:
   ```tsx
   const { data: specialties } = useApi<Specialty[]>(() => api.getSpecialties(), []);
   const { data: doctors } = useApi<Doctor[]>(() => api.getDoctors(), []);
   ```
2. Mantener fallback a mock data si la API falla (para que la landing no se rompa si el API está down)
3. Loading skeleton mientras cargan los datos
4. Los trust badges (`{doctors.length}+ médicos verificados`) ahora usan data real

### T1.3 — DirectoryPage: Conectar a API
**Archivo:** `src/pages/public/DirectoryPage.tsx`

**Cambios:**
1. Reemplazar import mock con `useApi(() => api.getDoctors(filters), [filters])`
2. Los filtros (specialty, city, modality) se envían como query params al API
3. El componente `Select` de shadcn ya está implementado — solo cambiar la data source
4. Agregar loading skeletons en el grid
5. Manejar estado vacío real (API devuelve 0 resultados vs mock siempre tiene 8)

### T1.4 — DoctorProfilePage: Conectar a API
**Archivo:** `src/pages/public/DoctorProfilePage.tsx`

**Cambios:**
1. Reemplazar `doctors.find(d => d.publicSlug === slug) || doctors[0]` con:
   ```tsx
   const { data: doctor, loading, error } = useApi<Doctor>(() => api.getDoctor(slug!), [slug]);
   ```
2. **FIX CRÍTICO:** Si el slug no existe, mostrar 404 — NO fallback a `doctors[0]`
3. Disponibilidad: reemplazar grid hardcodeado con `useApi(() => api.getPublicDoctorAvailability(doctor.id))`
4. Reseñas: reemplazar filtro mock con data del API
5. Sidebar "Próximos horarios": usar data real de disponibilidad
6. Botón "Agendar Cita": conectar a flujo real (requiere login → redirect a `/login?redirect=/medicos/${slug}`)

### T1.5 — ArticlePage: Conectar a API
**Archivo:** `src/pages/public/ArticlePage.tsx`

**Cambios:**
1. Reemplazar fallback `articles[0]` con `useApi(() => api.getArticle(slug), [slug])`
2. Si slug no existe → 404
3. Mostrar contenido real del artículo (body, no solo excerpt)

### T1.6 — DoctorProfile: Fix form submission
**Archivo:** `src/pages/doctor/DoctorProfile.tsx`

**Problema actual:** `handleSave` envía `{ id: doc.id }` — no recoge valores del form.

**Fix:**
```tsx
// Agregar state para cada campo
const [form, setForm] = useState({
  displayName: doc.displayName,
  professionalTitle: doc.professionalTitle,
  bio: doc.bio,
  yearsExperience: doc.yearsExperience,
  minsaCode: doc.minsaCode,
  defaultConsultationPrice: doc.defaultConsultationPrice,
  whatsappNumber: doc.whatsappNumber,
  publicSlug: doc.publicSlug,
});

// Cada Input: defaultValue → value + onChange
<Input value={form.displayName} onChange={e => setForm({...form, displayName: e.target.value})} />

// handleSave envía el form completo
const handleSave = async () => {
  const saved = await updateProfile.execute(form);
  ...
};
```

**Lo mismo para:** SEO fields, WhatsApp, slug.

### T1.7 — DoctorSettings: Fix form submission
**Archivo:** `src/pages/doctor/DoctorSettings.tsx`

**Problema:** `saveSettings(section)` envía `{ settingsSection: section }` sin datos.

**Fix:** Recolectar valores de todos los checkboxes/inputs antes de enviar:
```tsx
const saveSettings = async (section: string) => {
  if (section === 'availability') {
    const rules = days.map((day, i) => ({
      day,
      enabled: refs[i].enabled.current?.checked,
      startTime: refs[i].start.current?.value,
      endTime: refs[i].end.current?.value,
    }));
    await updateProfile.execute({ availability: rules });
  }
  // Similar para payment_methods, notifications, tax_data
};
```

### T1.8 — DoctorConsultation: Fix stubs
**Archivo:** `src/pages/doctor/DoctorConsultation.tsx`

**Audio recording stub:**
- Implementar con `MediaRecorder API` o desactivar el botón con tooltip "Próximamente"
- Si se implementa: grabar → enviar a API para transcripción → poblar campo `subjective`

**Signos vitales:**
- Los inputs ya existen pero están vacíos (`placeholder="—"`)
- Conectar a state y enviar con la nota clínica

**Receta:**
- Los inputs de medicamento no tienen state management
- Implementar array de medicamentos con add/remove
- Conectar "Imprimir receta" a window.print() con CSS @media print

---

## FASE 2 — ARQUITECTURA Y RENDIMIENTO (3-4 días)

### T2.1 — Lazy Loading de páginas
**Archivo:** `src/App.tsx`

**Cambio:** Convertir imports estáticos a `React.lazy()`:

```tsx
// ANTES
import LandingPage from '@/pages/public/LandingPage';

// DESPUÉS
const LandingPage = React.lazy(() => import('@/pages/public/LandingPage'));
```

**Aplicar a TODAS las páginas** (25+ componentes). Wrap con `<Suspense fallback={<PageSkeleton />}>`.

**Impacto esperado:** Bundle inicial reducido de ~300KB a ~80KB.

### T2.2 — Consolidar layouts duplicados
**Archivos:**
- `src/components/layout/PatientLayout.tsx`
- `src/components/layout/DoctorLayout.tsx`
- `src/components/layout/AdminLayout.tsx`
- **NUEVO:** `src/components/layout/PortalLayout.tsx`

**Crear `PortalLayout` genérico:**
```tsx
interface PortalConfig {
  portalName: string;
  icon: React.ElementType;
  navItems: NavItem[];
  accentColor?: string;
  allowedRoles: string[];
}

function PortalLayout({ config }: { config: PortalConfig }) {
  // Un solo componente con sidebar, mobile bar, breadcrumbs, auth guard
}
```

**Cada layout se reduce a:**
```tsx
export default function PatientLayout() {
  return <PortalLayout config={patientConfig} />;
}
```

**Líneas ahorradas:** ~200 líneas de código duplicado.

### T2.3 — Error Boundaries
**Archivo nuevo:** `src/components/ErrorBoundary.tsx`

```tsx
class ErrorBoundary extends React.Component<{ fallback?: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return this.props.fallback || <ErrorCard onRetry={() => this.setState({ hasError: false })} />;
    return this.props.children;
  }
}
```

**Aplicar:**
- Wrap por portal en `App.tsx`: `<ErrorBoundary><PatientLayout /></ErrorBoundary>`
- Wrap por sección en páginas complejas (DoctorConsultation)

### T2.4 — Consolidar CSS theme
**Archivo:** `src/index.css`

**Problema:** Dos sistemas de tema compiten:
1. `@theme { --color-primary: #0E7C6B; ... }` (custom)
2. `@theme inline { --font-heading: var(--font-sans); ... }` + `:root { --primary: oklch(...); ... }` (shadcn)

**Línea 87-88:** `@theme inline` overridea `--font-heading` a `var(--font-sans)`, destruyendo Plus Jakarta Sans.

**Fix:**
- Mantener el sistema custom (`@theme { ... }`) como fuente de verdad
- Eliminar o alinear el bloque `:root` oklch con los valores custom
- Remover la línea `--font-heading: var(--font-sans);` del `@theme inline`
- Asegurar que `--font-heading` apunta a `'Plus Jakarta Sans'`

---

## FASE 3 — UX Y FUNCIONALIDAD (3-4 días)

### T3.1 — Reemplazar `window.prompt()` en Admin
**Archivos:**
- `src/pages/admin/AdminPlans.tsx` (4 prompts para crear, 4 para editar)
- `src/pages/admin/AdminDoctors.tsx` (1 prompt para rechazo)
- `src/pages/admin/AdminSpecialties.tsx` (1 prompt para crear)
- `src/pages/admin/AdminReviews.tsx` (1 prompt para rechazo)

**Solución:** Crear componente `ConfirmDialog` reutilizable:

```tsx
// src/components/ui/confirm-dialog.tsx
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (data: Record<string, string>) => void;
  title: string;
  fields: { name: string; label: string; type?: string; defaultValue?: string }[];
}
```

**AdminPlans — handleCreate:**
```tsx
const [createDialogOpen, setCreateDialogOpen] = useState(false);

<Button onClick={() => setCreateDialogOpen(true)}>Nuevo plan</Button>
<ConfirmDialog
  open={createDialogOpen}
  onClose={() => setCreateDialogOpen(false)}
  onConfirm={async (data) => {
    await createPlan.execute({ ...data, price: Number(data.price), features: data.features.split(',') });
    refetch();
  }}
  title="Crear plan"
  fields={[
    { name: 'name', label: 'Nombre del plan' },
    { name: 'price', label: 'Precio', type: 'number' },
    { name: 'cycle', label: 'Ciclo', defaultValue: 'NIO/mes' },
    { name: 'features', label: 'Características (separadas por coma)' },
  ]}
/>
```

### T3.2 — Fix 404 HTTP status
**Archivo:** `vite.config.ts` + `public/_redirects` (Cloudflare Pages)

**Problema:** SPA devuelve HTTP 200 para rutas no existentes.

**Fix:** En Cloudflare Pages, agregar `_redirects`:
```
/* /index.html 200
```

Esto es correcto para SPA routing, pero para rutas que realmente no existen en el frontend, necesitamos que el componente `NotFound` setee el título correcto:

```tsx
function NotFound() {
  useEffect(() => { document.title = '404 — ConsultaOS'; }, []);
  return (/* ... */);
}
```

### T3.3 — Fix footer links rotos
**Archivo:** `src/components/layout/PublicFooter.tsx`

**Opción A (recomendada):** Crear las páginas faltantes:
- `src/pages/public/TermsPage.tsx` — Términos de uso
- `src/pages/public/PrivacyPage.tsx` — Política de privacidad
- `src/pages/public/ContactPage.tsx` — Contacto (form + WhatsApp + email)

**Opción B (mínimo):** Redirigir links a secciones existentes:
```tsx
{ label: 'Términos de uso', to: '/#como-funciona' },
{ label: 'Privacidad', to: '/#como-funciona' },
{ label: 'Contacto', to: '/#como-funciona' },
```

**También fix:**
- WhatsApp: `wa.me/50500000000` → número real
- Social links: `facebook.com`, `instagram.com` → URLs reales
- `info@consultaos.ni` → email real

### T3.4 — Fix DoctorProfilePage fallback
**Archivo:** `src/pages/public/DoctorProfilePage.tsx`

```tsx
// ANTES (muestra médico equivocado si slug no existe)
const doctor = doctors.find(d => d.publicSlug === slug) || doctors[0];

// DESPUÉS (con API)
const { data: doctor, loading, error } = useApi<Doctor>(() => api.getDoctor(slug!), [slug]);
if (error) return <NotFound />;
```

### T3.5 — Fix AdminAudit search
**Archivo:** `src/pages/admin/AdminAudit.tsx`

**Problema:** Input de búsqueda no tiene `onChange` handler.

```tsx
const [search, setSearch] = useState('');

<Input
  placeholder="Buscar por usuario, acción..."
  value={search}
  onChange={e => setSearch(e.target.value)}
  className="pl-10 h-11 rounded-xl"
/>

// Filtrar logs
const filtered = (auditLogs ?? []).filter(log =>
  !search || log.actorName?.toLowerCase().includes(search.toLowerCase()) ||
  log.action?.toLowerCase().includes(search.toLowerCase())
);
```

### T3.6 — Página de especialidades real
**Archivo:** `src/pages/public/SpecialtiesPage.tsx` (nuevo)

**Problema:** `/especialidades` renderiza `DirectoryPage` igual que `/medicos`.

**Solución:** Crear página dedicada:
- Grid de especialidades con iconos y conteo de doctores
- Click en especialidad → `/especialidades/:slug` con doctores filtrados
- Conectar a `api.getSpecialties()`

### T3.7 — Página de artículos
**Archivo:** `src/pages/public/ArticlesPage.tsx` (nuevo)

**Problema:** `/articulos` devuelve 404.

**Solución:** Crear página de listado:
- Grid de artículos con título, excerpt, autor, fecha
- Conectar a `api.getArticles()`
- Link a `/articulos/:slug` (ArticlePage ya existe)

---

## FASE 4 — ACCESIBILIDAD Y CALIDAD (2-3 días)

### T4.1 — Keyboard navigation en componentes custom
**Archivos:**
- `src/components/ui/dialog.tsx`
- `src/components/ui/sheet.tsx`
- `src/components/ui/dropdown-menu.tsx`

**Implementar:**
- `Escape` para cerrar
- Focus trap (primer/último elemento)
- `aria-modal="true"`, `aria-labelledby`, `role="dialog"`
- Return focus al trigger al cerrar

**Alternativa:** Migrar a shadcn/radix primitives (más robusto, menos código custom).

### T4.2 — React Testing Library + Vitest
**Archivos nuevos:**
- `vitest.config.ts`
- `src/__tests__/` directory
- Tests para: AuthContext, api.ts, utils.ts, ProtectedRoute

**Setup:**
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

**Tests prioritarios:**
1. Auth flow: login → redirect por rol
2. ProtectedRoute: sin auth → redirect a /login
3. API client: error handling, token management
4. Utils: formatCurrency, formatDate, getStatusColor

### T4.3 — SEO improvements
**Archivo:** `index.html` + páginas individuales

- Agregar `<link rel="canonical" href="https://consultaos.nicaragua.pages.dev" />`
- OG image: captura de pantalla del landing
- Structured data (JSON-LD) para Organization y MedicalBusiness
- `<title>` dinámico por página (usar `document.title` o react-helmet)

---

## FASE 5 — POLISH FINAL (1-2 días)

### T5.1 — Avatar URLs
**Archivo:** `src/data/mock-doctors.ts`

- Subir fotos placeholder a un bucket (R2/Cloudflare)
- O usar `ui-avatars.com` como fallback dinámico:
  ```tsx
  const avatarUrl = doc.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.displayName)}&background=0E7C6B&color=fff&size=96`;
  ```

### T5.2 — README profesional
**Archivo:** `README.md`

Estructura:
- Descripción del proyecto
- Stack tecnológico
- Setup (install, dev, build, deploy)
- Variables de entorno
- Estructura de directorios
- Convenciones de código
- Roadmap

### T5.3 — Eliminar RoleSwitcher en producción
**Archivo:** `src/App.tsx`

Ya está correcto (`import.meta.env.DEV`), pero verificar que el build de producción no lo incluye. Test: `npm run build && grep -r "RoleSwitcher" dist/`

---

## CRONOGRAMA ESTIMADO

| Fase | Duración | Dependencias |
|------|----------|-------------|
| **Fase 0** — Auth | 3-4 días | API backend debe tener endpoints de auth |
| **Fase 1** — Data real | 4-5 días | API endpoints públicos deben existir |
| **Fase 2** — Arquitectura | 3-4 días | Ninguna |
| **Fase 3** — UX | 3-4 días | Fase 0 (login page) para auth flows |
| **Fase 4** — Calidad | 2-3 días | Ninguna |
| **Fase 5** — Polish | 1-2 días | Todas las anteriores |
| **TOTAL** | **16-22 días** | |

**Paralelizables:** Fase 2 y Fase 4 no dependen de Fase 0/1. Se pueden hacer en paralelo.

---

## ARCHIVOS A MODIFICAR/CREAR (resumen)

### Nuevos (12 archivos):
```
src/pages/auth/LoginPage.tsx
src/pages/auth/RegisterPage.tsx
src/pages/public/TermsPage.tsx
src/pages/public/PrivacyPage.tsx
src/pages/public/ContactPage.tsx
src/pages/public/SpecialtiesPage.tsx
src/pages/public/ArticlesPage.tsx
src/components/layout/PortalLayout.tsx
src/components/ProtectedRoute.tsx
src/components/ErrorBoundary.tsx
src/components/ui/confirm-dialog.tsx
public/_redirects
```

### Modificados (22 archivos):
```
src/App.tsx
src/lib/api.ts
src/lib/auth-context.tsx
src/data/types.ts
src/index.css
src/pages/public/LandingPage.tsx
src/pages/public/DirectoryPage.tsx
src/pages/public/DoctorProfilePage.tsx
src/pages/public/ArticlePage.tsx
src/pages/doctor/DoctorProfile.tsx
src/pages/doctor/DoctorSettings.tsx
src/pages/doctor/DoctorConsultation.tsx
src/pages/admin/AdminPlans.tsx
src/pages/admin/AdminDoctors.tsx
src/pages/admin/AdminSpecialties.tsx
src/pages/admin/AdminReviews.tsx
src/pages/admin/AdminAudit.tsx
src/components/layout/PublicHeader.tsx
src/components/layout/PublicFooter.tsx
src/components/layout/PatientLayout.tsx
src/components/layout/DoctorLayout.tsx
src/components/layout/AdminLayout.tsx
README.md
```

---

## PREREQUISITOS DEL BACKEND (API)

Algunas tareas requieren que el backend soporte:

1. **Auth endpoints** (ya existen según api.ts): `/auth/login`, `/auth/register`, `/auth/me`
2. **Public endpoints** (ya existen): `/public/doctors`, `/public/specialties`, `/public/articles`
3. **Verificar que devuelven data real** (no solo 200 vacío)

Si el backend aún no tiene data real, las Fases 0-1 se pueden hacer con mock data como fallback mientras se conecta.
