PRD — Aplicación Médica “Consultorio OS + Directorio Médico Verificado”

1\. Rol del Asistente



Eres un desarrollador de software experto de clase mundial en React, TypeScript, Tailwind CSS, ShadCN/UI, Vite, Cloudflare Workers, Cloudflare Pages, Cloudflare R2, Cloudflare Hyperdrive, Cloudflare Turnstile, Cloudflare Workers AI, Neon PostgreSQL y Drizzle ORM.



Tu misión es construir una aplicación médica digital profesional, mobile-first, segura y altamente funcional para médicos privados, consultorios y pacientes en Nicaragua.



Debes construir con máxima precisión, cuidando la privacidad de datos médicos, la claridad de la experiencia de usuario y la escalabilidad progresiva. No uses Supabase, Firebase, Vercel Functions, Clerk, Auth0, AWS, S3, Twilio, SendGrid, Stripe ni ningún servicio externo que no haya sido solicitado. El backend debe usar únicamente servicios de Cloudflare en tier gratis y Neon en tier gratis como base de datos.



El producto no debe parecer una simple app de citas. Debe sentirse como un sistema operativo diario para médicos privados, combinado con un directorio médico verificado para pacientes.



2\. Descripción General y Visión



Nombre provisional del producto: ConsultaOS Nicaragua. El nombre es editable.



La aplicación es una plataforma médica digital para Nicaragua que permite a pacientes encontrar médicos verificados, revisar sus perfiles, ver disponibilidad, agendar citas, llenar datos previos a la consulta y consultar su historial básico. Para médicos y consultorios, la aplicación permite administrar agenda, pacientes, expediente clínico, notas médicas, pagos, ingresos diarios, perfil público, contenido educativo y reputación.



La visión inicial del cliente era un “Alibaba para servicios médicos en Nicaragua”, pero para el MVP se debe enfocar en resolver primero el día a día del médico privado: agenda, pacientes, expediente, cobros e ingresos. El marketplace crecerá naturalmente cuando existan médicos activos y perfiles públicos útiles.



Problema principal



Los médicos privados y consultorios gestionan demasiadas tareas por WhatsApp, llamadas, libretas, archivos físicos y procesos manuales. Esto genera citas perdidas, desorden administrativo, poca visibilidad financiera, expedientes dispersos y baja presencia digital profesional.



Los pacientes, por otro lado, tienen dificultad para encontrar médicos confiables, saber precios, ver disponibilidad, comparar especialidades y agendar sin fricción.



Usuarios objetivo



Usuarios principales:



Médicos privados independientes.

Consultorios pequeños o medianos.

Especialistas que desean captar pacientes.

Asistentes o recepcionistas médicas.

Pacientes urbanos que buscan atención médica confiable.

Administrador de la plataforma.

Objetivo principal del MVP



Entregar una aplicación funcional para un piloto con aproximadamente 20 médicos aliados donde cada médico pueda:



Crear y publicar un perfil profesional verificado.

Configurar servicios, precios, horarios y ubicaciones.

Recibir citas agendadas por pacientes.

Ver agenda diaria/semanal.

Recibir datos de pre-registro del paciente.

Crear expediente clínico básico imprimible.

Dictar o escribir notas médicas.

Registrar pagos manuales.

Ver ingresos diarios, semanales y mensuales.

Publicar contenido educativo básico.

Tener trazabilidad de acciones clínicas y administrativas.



El paciente debe poder:



Buscar médicos por especialidad, nombre, ubicación y disponibilidad.

Ver perfil del médico.

Agendar cita.

Llenar pre-registro antes de la consulta.

Consultar sus citas e indicaciones.

Gestionar familiares básicos.

Recibir recordatorios dentro de la app o vía flujo asistido de WhatsApp.

3\. Stack y Restricciones Técnicas

Frontend



Usar:



React.

TypeScript.

Vite.

Tailwind CSS.

ShadCN/UI.

Lucide React para iconografía.

React Router.

TanStack Query para manejo de server state.

Zod para validación compartida entre frontend y backend.

React Hook Form para formularios.

Recharts para dashboards financieros.

Date-fns o Luxon para fechas.

Timezone por defecto: America/Managua.



Diseño:



Mobile-first.

Dashboard moderno.

Componentes reutilizables.

Accesibilidad básica.

Estados vacíos claros.

Skeleton loaders.

Feedback visual para acciones médicas críticas.

Backend obligatorio



Usar únicamente servicios Cloudflare Free necesarios:



Cloudflare Pages para hosting del frontend.

Cloudflare Workers para API backend.

Cloudflare Hyperdrive para conexión optimizada a Neon PostgreSQL.

Cloudflare R2 para archivos privados: documentos, imágenes, adjuntos, audios temporales, PDFs exportados si aplica.

Cloudflare Turnstile para protección anti-bot en registro, login, formularios públicos y solicitudes sensibles.

Cloudflare KV solo para caché de datos públicos no sensibles, feature flags y rate-limit ligero. No guardar datos clínicos en KV.

Cloudflare Queues para tareas asíncronas: transcripción, generación de borradores, recordatorios internos, procesamiento de archivos.

Cloudflare Cron Triggers para revisar recordatorios pendientes y tareas de mantenimiento.

Cloudflare Workers AI para funciones de IA limitadas: transcripción de audio y estructuración de borradores clínicos, siempre con revisión obligatoria del médico.

Cloudflare AI Gateway opcional para observabilidad y control de uso de IA si se activa Workers AI.



Base de datos:



Neon PostgreSQL Free.

Drizzle ORM.

Drizzle Kit para migraciones.

No exponer connection string de Neon en frontend.

Todo acceso a base de datos debe pasar por Cloudflare Workers.



Autenticación:



Opción recomendada: Neon Auth si se acepta como parte del stack Neon Free.

Alternativa si Neon Auth no se desea: autenticación custom desde Cloudflare Workers + Neon, con sesiones HTTP-only y roles en base de datos.

No usar Clerk, Auth0, Firebase Auth ni Supabase Auth.

Las sesiones no deben guardarse en localStorage.

Usar cookies seguras HttpOnly, Secure, SameSite=Lax cuando aplique.

Roles obligatorios: patient, doctor, assistant, admin, super\_admin.



Restricción importante de notificaciones:



No depender de email transaccional automático en MVP, porque Cloudflare Email Service en Workers Free no permite envío outbound a destinatarios arbitrarios.

MVP debe usar notificaciones in-app, recordatorios visibles en dashboard, generación de enlace WhatsApp asistido/manual y, si se implementa, Web Push/PWA como mejora.

WhatsApp automático, SMS y email real quedan fuera del MVP salvo que el cliente apruebe servicios externos o planes pagos.



Restricción de pagos:



No integrar Stripe ni pasarelas externas en MVP.

MVP debe registrar pagos manuales: efectivo, transferencia, tarjeta externa, cortesía, pendiente.

Pago online real queda para fase posterior con integración local validada.



Restricción de facturación:



No prometer facturación electrónica fiscal completa en MVP.

MVP debe permitir recibo interno, reporte de ingresos y datos fiscales configurables del médico.

Integración formal con DGI/RUC queda para fase posterior validada con contador/abogado local.

4\. Arquitectura General

Tipo de aplicación



Aplicación web responsive tipo SaaS/PWA, con tres caras:



Directorio público para pacientes.

Portal del paciente.

Panel médico/consultorio.

Panel administrativo de plataforma.

Arquitectura recomendada



Frontend:



/ Landing pública.

/medicos Directorio.

/medicos/:slug Perfil público del médico.

/especialidades/:slug Listado por especialidad.

/articulos/:slug Contenido educativo.

/app/paciente/\* Portal paciente.

/app/doctor/\* Portal médico.

/app/admin/\* Administración.



Backend:



Cloudflare Worker API bajo /api/\*.

Hono recomendado para router backend.

Drizzle ORM para consultas.

Hyperdrive para Neon.

R2 para archivos.

Workers AI para audio/IA.

Queues para tareas asíncronas.

Cron para recordatorios y limpieza.



Estructura de carpetas sugerida:



/src frontend React.

/src/components componentes UI.

/src/pages páginas.

/src/features módulos por dominio.

/src/lib/api.ts cliente API.

/src/lib/auth.ts cliente auth.

/src/lib/validators esquemas Zod compartidos.

/worker Cloudflare Worker API.

/worker/routes rutas backend.

/worker/services lógica de negocio.

/worker/middleware auth, RBAC, rate limit, Turnstile.

/worker/db Drizzle client.

/drizzle schema y migraciones.

/shared tipos compartidos.

5\. Principios de Producto



La aplicación debe resolver dolores reales, no solo verse bonita.



Principios:



Menos WhatsApp desordenado: la agenda y el pre-registro deben reducir mensajes manuales.

Más pacientes para el médico: el perfil público debe funcionar como mini landing page.

Más control financiero: el médico debe saber cuánto ganó hoy.

Expediente simple e imprimible: el médico debe documentar sin sentir que usa software hospitalario pesado.

Confianza: perfiles verificados, credenciales, reseñas moderadas y contenido educativo.

Mobile-first real: muchas acciones deben poder hacerse desde teléfono.

Privacidad desde el diseño: datos clínicos siempre protegidos por roles, permisos y auditoría.

IA como asistente, no como médico: la IA solo transcribe/estructura; el médico revisa y aprueba.

6\. Roles y Permisos

Paciente



Puede:



Registrarse gratis.

Buscar médicos.

Ver perfiles públicos.

Agendar citas.

Llenar pre-registro.

Ver sus citas.

Ver indicaciones compartidas por el médico.

Subir documentos médicos propios.

Gestionar familiares.

Cancelar o reprogramar según reglas del médico.

Dejar reseña después de una cita completada.



No puede:



Ver expediente interno completo si el médico no lo comparte.

Editar notas clínicas.

Ver información financiera del médico.

Ver datos de otros pacientes.

Médico



Puede:



Configurar perfil público.

Configurar especialidades, servicios, precios y ubicaciones.

Configurar disponibilidad.

Ver agenda.

Ver pacientes asociados a sus citas.

Ver pre-registro.

Crear y editar notas clínicas.

Dictar audio para generar borrador de nota.

Aprobar notas generadas por IA.

Crear indicaciones/receta imprimible.

Registrar pagos.

Ver dashboard financiero propio.

Publicar contenido educativo.

Invitar asistentes con permisos limitados.



No puede:



Ver pacientes de otros médicos.

Acceder a datos administrativos globales.

Modificar reseñas manualmente.

Eliminar auditoría clínica.

Asistente / Recepción



Puede, según permisos asignados por médico:



Ver agenda.

Confirmar cita.

Reprogramar cita.

Registrar llegada/check-in.

Registrar pago.

Ver datos básicos del paciente necesarios para atención.

Descargar comprobantes administrativos.



No puede por defecto:



Ver notas clínicas completas.

Editar diagnóstico.

Firmar recetas.

Aprobar notas médicas.

Ver pacientes de otros médicos.

Admin de Plataforma



Puede:



Ver médicos registrados.

Verificar credenciales.

Activar/desactivar perfiles.

Moderar contenido público.

Moderar reseñas.

Configurar especialidades.

Gestionar planes, comisiones y suscripciones.

Ver métricas agregadas no clínicas.

Ver logs de auditoría.



No debe poder leer datos clínicos sensibles salvo permiso excepcional de super\_admin, motivo documentado y auditoría obligatoria.



Super Admin



Puede:



Gestión técnica total.

Acceso excepcional a datos para soporte/legal.

Toda acción sobre datos clínicos debe quedar en audit log con motivo obligatorio.

7\. Modelos de Datos Clave en Neon PostgreSQL



Usar UUIDs como claves primarias. Usar created\_at, updated\_at, deleted\_at cuando aplique. Usar soft delete para entidades sensibles.



Autenticación y perfiles

users



Si se usa Neon Auth, esta tabla puede mapearse o complementarse con el usuario auth.



Campos:



id

auth\_provider\_id

email

phone

full\_name

role

status

last\_login\_at

created\_at

updated\_at

user\_profiles

id

user\_id

avatar\_file\_id

national\_id\_optional

date\_of\_birth

gender

address

city

emergency\_contact\_name

emergency\_contact\_phone

created\_at

updated\_at

Médicos

doctor\_profiles

id

user\_id

public\_slug

display\_name

professional\_title

bio

years\_experience

minsa\_code

verification\_status: pending, verified, rejected, suspended

profile\_photo\_file\_id

cover\_image\_file\_id

default\_consultation\_price

currency: NIO, USD

accepts\_online\_booking

accepts\_in\_person

accepts\_virtual

public\_phone\_visible

whatsapp\_number

seo\_title

seo\_description

created\_at

updated\_at

doctor\_credentials

id

doctor\_id

credential\_type: minsa\_code, degree, specialty, hospital\_accreditation, license, other

credential\_name

issuing\_institution

credential\_number

file\_id

verification\_status

verified\_by\_admin\_id

verified\_at

notes

specialties

id

name

slug

description

icon

is\_active

doctor\_specialties

id

doctor\_id

specialty\_id

is\_primary

clinics

id

name

address

city

google\_maps\_url

phone

is\_active

doctor\_locations

id

doctor\_id

clinic\_id

room\_or\_floor

custom\_address

is\_primary

instructions

Servicios y disponibilidad

doctor\_services

id

doctor\_id

name

description

duration\_minutes

price

currency

modality: in\_person, virtual, both

requires\_prepayment

is\_active

availability\_rules

id

doctor\_id

location\_id

day\_of\_week

start\_time

end\_time

slot\_duration\_minutes

is\_active

availability\_exceptions

id

doctor\_id

date

start\_time

end\_time

type: blocked, extra\_available

reason

Pacientes y familiares

patient\_profiles

id

user\_id

full\_name

date\_of\_birth

gender

phone

email

address

city

blood\_type\_optional

allergies\_summary

chronic\_conditions\_summary

created\_at

updated\_at

patient\_family\_members

id

owner\_patient\_id

full\_name

relationship

date\_of\_birth

gender

phone\_optional

notes

created\_at

Citas

appointments

id

doctor\_id

patient\_id

family\_member\_id\_nullable

service\_id

location\_id

start\_at

end\_at

timezone

status: requested, confirmed, checked\_in, in\_consultation, completed, cancelled, no\_show, rescheduled

modality

chief\_complaint\_short

price\_snapshot

currency

created\_by\_user\_id

source: directory, doctor\_manual, admin, referral

cancellation\_reason

rescheduled\_from\_appointment\_id

created\_at

updated\_at

appointment\_status\_history

id

appointment\_id

old\_status

new\_status

changed\_by\_user\_id

reason

created\_at

Pre-registro

intake\_forms

id

appointment\_id

patient\_id

reason\_for\_visit

symptoms

symptom\_started\_at\_optional

current\_medications

allergies

chronic\_conditions

past\_surgeries

family\_history

pregnancy\_status\_optional

attached\_files\_count

consent\_accepted

consent\_id

completed\_at

created\_at

updated\_at

Expediente clínico

medical\_records

id

patient\_id

doctor\_id

record\_number

status: active, archived

created\_at

updated\_at

clinical\_notes

id

medical\_record\_id

appointment\_id

doctor\_id

patient\_id

note\_type: initial, follow\_up, procedure, evolution, other

subjective

objective

assessment

plan

diagnosis\_text

diagnosis\_codes\_optional

treatment\_plan

patient\_education

follow\_up\_instructions

ai\_generated

ai\_reviewed\_by\_doctor

doctor\_approved\_at

locked\_at

created\_by\_user\_id

updated\_by\_user\_id

created\_at

updated\_at

vital\_signs

id

appointment\_id

patient\_id

doctor\_id

height\_cm

weight\_kg

temperature\_c

blood\_pressure\_systolic

blood\_pressure\_diastolic

heart\_rate

respiratory\_rate

oxygen\_saturation

notes

created\_at

prescriptions

id

appointment\_id

clinical\_note\_id

doctor\_id

patient\_id

instructions\_general

status: draft, signed, cancelled

signed\_at

print\_count

created\_at

prescription\_items

id

prescription\_id

medication\_name

dosage

frequency

duration

route

instructions

Archivos

files

id

owner\_user\_id

patient\_id\_nullable

doctor\_id\_nullable

appointment\_id\_nullable

bucket

r2\_key

file\_name

mime\_type

size\_bytes

file\_category: profile\_photo, credential, lab\_result, medical\_document, audio\_note, prescription\_pdf, other

visibility: private, doctor\_patient\_shared, public

uploaded\_by\_user\_id

created\_at

expires\_at\_nullable

Audio e IA

ai\_jobs

id

doctor\_id

patient\_id\_nullable

appointment\_id\_nullable

job\_type: transcription, clinical\_note\_draft

status: queued, processing, completed, failed, cancelled

input\_file\_id\_nullable

input\_text\_nullable

output\_text\_nullable

model\_used

error\_message

created\_by\_user\_id

created\_at

completed\_at

Pagos y caja

payments

id

appointment\_id

doctor\_id

patient\_id

amount

currency

payment\_method: cash, transfer, card\_external, pending, courtesy, other

payment\_status: pending, paid, partial, refunded, cancelled

paid\_at

received\_by\_user\_id

notes

created\_at

cash\_ledger\_entries

id

doctor\_id

payment\_id\_nullable

entry\_type: income, refund, adjustment, commission, expense

amount

currency

description

created\_by\_user\_id

created\_at

Suscripciones y comisiones

doctor\_plans

id

name

monthly\_price

annual\_price

currency

features\_json

is\_active

doctor\_subscriptions

id

doctor\_id

plan\_id

status

billing\_cycle

started\_at

ends\_at

notes

platform\_commissions

id

appointment\_id

doctor\_id

base\_amount

commission\_percent

commission\_amount

currency

status: pending, collected, waived

Contenido y reputación

content\_posts

id

doctor\_id

title

slug

excerpt

body

cover\_file\_id

specialty\_id\_nullable

status: draft, published, archived

seo\_title

seo\_description

published\_at

created\_at

updated\_at

reviews

id

appointment\_id

doctor\_id

patient\_id

rating

comment

status: pending, published, rejected

moderated\_by\_admin\_id

created\_at

Consentimientos y auditoría

consents

id

user\_id

patient\_id\_nullable

consent\_type: privacy\_policy, terms, medical\_data\_processing, telemedicine, ai\_assistance

version

accepted\_at

ip\_address

user\_agent

audit\_logs

id

actor\_user\_id

target\_user\_id\_nullable

entity\_type

entity\_id

action

reason\_nullable

ip\_address

user\_agent

metadata\_json

created\_at

Notificaciones internas

notifications

id

user\_id

type

title

body

data\_json

read\_at

created\_at

reminder\_jobs

id

appointment\_id

user\_id

reminder\_type: appointment\_24h, appointment\_2h, follow\_up

channel: in\_app, web\_push, whatsapp\_assisted

status: pending, sent, failed, manual\_required

scheduled\_at

sent\_at

8\. Seguridad y Control de Acceso



No usar RLS de Supabase porque no se usará Supabase.



La seguridad se implementará así:



Todo acceso a datos pasa por Cloudflare Workers.

El frontend nunca recibe credenciales de Neon.

El Worker valida sesión, rol y permisos en cada endpoint.

Cada acción sensible genera audit log.

Los archivos en R2 son privados.

Los archivos se entregan con URLs firmadas temporales.

Los datos clínicos no se guardan en KV ni en localStorage.

Los datos públicos cacheables se separan de los clínicos.

Las acciones de admin sobre datos sensibles requieren motivo.

Las notas clínicas aprobadas deben poder bloquearse contra edición accidental.

Las correcciones clínicas deben crear nueva versión o evento de auditoría.

Turnstile debe proteger formularios públicos y acciones de registro/login.

Rate limit por IP y usuario en endpoints sensibles.

Consentimiento explícito para tratamiento de datos médicos.

Consentimiento separado para uso de IA en transcripción/borrador clínico.

La IA nunca debe aprobar ni firmar notas, recetas o diagnósticos.



Permisos mínimos:



Paciente solo ve sus datos.

Médico solo ve pacientes vinculados a sus citas.

Asistente solo ve lo permitido por el médico.

Admin ve datos operativos y públicos.

Super Admin tiene acceso excepcional auditado.

9\. Flujo de Usuario Detallado

Flujo paciente: buscar y agendar

Paciente entra a la landing.

Ve buscador principal: “¿Qué especialista necesitas?”

Puede buscar por:

Especialidad.

Nombre del médico.

Ciudad.

Disponibilidad.

Modalidad presencial/virtual.

Entra al perfil del médico.

Revisa:

Foto.

Especialidad.

Verificación.

Experiencia.

Ubicaciones.

Precio desde.

Horarios disponibles.

Reseñas.

Artículos o videos.

Selecciona servicio.

Selecciona fecha y hora.

Inicia sesión o se registra.

Confirma cita.

Llena pre-registro:

Motivo de consulta.

Síntomas.

Antecedentes.

Medicamentos.

Alergias.

Archivos.

Consentimiento.

Recibe confirmación en pantalla.

La cita aparece en su portal.

Recibe recordatorio in-app.

Puede abrir botón de WhatsApp asistido para confirmar manualmente si el médico lo permite.

Flujo médico: configuración inicial

Médico recibe invitación del admin.

Crea cuenta o inicia sesión.

Completa perfil:

Nombre profesional.

Bio.

Especialidad.

Código MINSA.

Años de experiencia.

Ubicaciones.

Foto.

Servicios.

Precios.

Disponibilidad.

Sube credenciales.

Perfil queda en estado pending.

Admin verifica.

Perfil pasa a verified.

Perfil público queda activo.

Flujo médico: día de consulta

Médico entra al dashboard.

Ve resumen:

Citas de hoy.

Pacientes confirmados.

Pacientes pendientes.

Ingresos del día.

Pagos pendientes.

Próxima cita.

Selecciona una cita.

Revisa pre-registro.

Inicia consulta.

Completa signos vitales si aplica.

Crea nota clínica:

Manualmente, o

Por dictado de audio.

Si usa audio:

Graba audio.

Audio se sube a R2.

Worker crea job de transcripción.

Workers AI transcribe.

Workers AI genera borrador estructurado.

Médico revisa, edita y aprueba.

Médico crea indicaciones o receta.

Guarda nota.

Imprime expediente o indicaciones si lo necesita.

Marca cita como completada.

Registra pago.

Dashboard financiero se actualiza.

Flujo asistente

Asistente entra con rol limitado.

Ve agenda del médico asignado.

Confirma o reprograma citas.

Marca llegada del paciente.

Registra pago.

No ve nota clínica completa salvo permiso explícito.

Flujo admin

Admin entra al panel.

Ve métricas:

Médicos activos.

Citas del mes.

Nuevos pacientes.

Perfiles pendientes de verificación.

Reseñas pendientes.

Verifica médicos.

Modera contenido.

Configura especialidades.

Gestiona planes y comisiones.

Revisa logs de auditoría.

10\. Pantallas y Páginas

Públicas

Landing



Objetivo: explicar la propuesta y llevar a búsqueda/agendamiento.



Secciones:



Hero con buscador.

Especialidades populares.

Médicos destacados/verificados.

Beneficios para pacientes.

Beneficios para médicos.

CTA para médicos: “Quiero unirme”.

CTA para pacientes: “Buscar médico”.

Footer con términos, privacidad y contacto.

Directorio de médicos



Componentes:



Barra de búsqueda.

Filtros:

Especialidad.

Ciudad.

Modalidad.

Precio.

Disponibilidad.

Verificado.

Cards de médicos.

Ordenamiento:

Disponibilidad más cercana.

Mejor valorados.

Más relevantes.

Paginación.

Perfil público del médico



Debe funcionar como mini landing page profesional.



Secciones:



Hero del médico.

Insignia de verificación.

Especialidades.

Experiencia.

Ubicaciones.

Servicios y precios.

Agenda disponible.

Reseñas.

Contenido educativo.

CTA sticky mobile: “Agendar cita”.

CTA secundario: “Preguntar por WhatsApp” si el médico lo activa.

Página de artículo médico



Secciones:



Título.

Autor médico.

Especialidad.

Fecha.

Contenido.

CTA para agendar con el médico.

Artículos relacionados.

Portal paciente

Dashboard paciente

Próxima cita.

Citas pendientes.

Citas pasadas.

Familiares.

Documentos compartidos.

CTA para buscar médico.

Mis citas

Lista.

Estado.

Reprogramar.

Cancelar.

Ver instrucciones.

Completar pre-registro.

Pre-registro



Formulario paso a paso:



Datos generales.

Motivo de consulta.

Antecedentes.

Medicamentos/alergias.

Archivos.

Consentimiento.

Confirmación.

Mis documentos

Archivos subidos.

Indicaciones compartidas.

Recetas/formatos imprimibles si el médico los comparte.

Familiares

Añadir familiar.

Editar familiar.

Agendar para familiar.

Portal médico

Dashboard médico



Cards:



Citas hoy.

Citas pendientes.

Pacientes nuevos.

Ingresos hoy.

Pagos pendientes.

No-shows.

Próxima cita.



Accesos rápidos:



Nueva cita manual.

Nuevo paciente.

Editar disponibilidad.

Registrar pago.

Crear artículo.

Agenda



Vistas:



Día.

Semana.

Lista.



Acciones:



Crear cita.

Reprogramar.

Cancelar.

Confirmar.

Marcar check-in.

Iniciar consulta.

Pacientes

Buscar paciente.

Ver historial de citas.

Ver expediente.

Ver archivos.

Crear nota.

Consulta



Pantalla central del médico.



Panel izquierdo:



Datos del paciente.

Edad.

Alergias.

Antecedentes.

Motivo de consulta.

Archivos.



Panel central:



Nota clínica SOAP.

Signos vitales.

Diagnóstico.

Plan.

Receta/indicaciones.



Panel derecho:



Historial.

Documentos.

Botón dictar.

Botón imprimir.

Botón finalizar consulta.

Expediente clínico



Debe permitir:



Vista cronológica.

Notas por consulta.

Impresión tamaño carta.

Encabezado con médico, paciente, fecha/hora, código profesional.

Firma/sello/código textual.

No edición libre de notas bloqueadas sin crear corrección/versionado.

Caja / Finanzas



Tabs:



Hoy.

Semana.

Mes.

Rango personalizado.



Métricas:



Total cobrado.

Total pendiente.

Consultas realizadas.

Pacientes nuevos.

Ingresos por método.

Comisiones de plataforma.

Exportar CSV.

Perfil público



Editor:



Foto.

Bio.

Especialidades.

Credenciales.

Servicios/precios.

Ubicaciones.

SEO.

WhatsApp.

Vista previa.

Contenido educativo

Crear artículo.

Editar artículo.

Estado draft/published.

SEO title/description.

CTA a perfil.

Configuración

Disponibilidad.

Servicios.

Ubicaciones.

Asistentes.

Métodos de pago aceptados.

Datos fiscales.

Privacidad.

Notificaciones.

Admin

Dashboard admin

Métricas generales.

Médicos pendientes.

Citas totales.

Pacientes registrados.

Ingresos plataforma.

Alertas.

Verificación de médicos

Lista de médicos.

Documentos.

Código MINSA.

Estado.

Aprobar/rechazar.

Motivo.

Especialidades

Crear/editar especialidades.

Slugs SEO.

Iconos.

Moderación

Artículos.

Reseñas.

Reportes.

Planes y comisiones

Crear planes.

Asignar plan a médico.

Ver comisiones pendientes.

Auditoría

Logs filtrables por usuario, entidad, acción y fecha.

11\. Funcionalidades Clave y Orden de Implementación

Orden obligatorio



Seguir este orden:



Diseño frontend completo con datos mock.

Estructura backend Cloudflare Workers + Neon.

Autenticación y roles.

Conexión real a base de datos.

Agenda y citas.

Pre-registro.

Expediente clínico.

Pagos manuales y dashboard financiero.

Perfil público y directorio.

Archivos en R2.

Contenido educativo.

IA por audio como feature beta.

Auditoría, seguridad y QA.

MVP funcional obligatorio

1\. Directorio médico verificado



Debe incluir:



Listado de médicos.

Perfil público.

Filtros.

Especialidades.

Badge de verificación.

CTA de agendar.

SEO básico por slug.



Criterio de aceptación:



Un paciente puede encontrar un médico, revisar su perfil y comenzar una reserva en menos de 3 minutos desde móvil.

2\. Agenda médica



Debe incluir:



Horarios por médico.

Servicios con duración.

Bloqueos.

Citas manuales y públicas.

Estados de cita.

Reprogramación.

Cancelación.

Prevención de traslapes.

Vista día/semana/lista.



Criterio de aceptación:



Un médico puede configurar disponibilidad semanal y recibir citas reales sin traslapes.

3\. Pre-registro del paciente



Debe incluir:



Formulario previo a cita.

Adjuntos.

Consentimiento.

Vista médica ordenada.



Criterio de aceptación:



Antes de la consulta, el médico ve datos del paciente cargados y listos.

4\. Expediente clínico básico



Debe incluir:



Ficha paciente.

Notas clínicas.

Estructura SOAP.

Signos vitales.

Diagnóstico textual.

Plan.

Indicaciones.

Impresión.

Historial cronológico.

Firma/código textual del médico.



Criterio de aceptación:



El médico puede crear una nota, guardarla, verla en historial e imprimirla con formato profesional.

5\. Dictado de nota médica



Debe incluir:



Botón para dictar/grabar.

Subida a R2.

Transcripción con Workers AI.

Borrador estructurado.

Edición obligatoria.

Aprobación del médico.

Registro de que fue asistido por IA.



Criterio de aceptación:



El médico puede convertir audio en borrador clínico, editarlo y aprobarlo. La app nunca debe guardar una nota IA como definitiva sin aprobación humana.

6\. Caja y dashboard financiero



Debe incluir:



Registro de pago.

Método de pago.

Estado.

Ingresos diarios.

Ingresos semanales.

Ingresos mensuales.

Pagos pendientes.

Export CSV.

Comisión plataforma calculada si aplica.



Criterio de aceptación:



Al final del día, el médico puede ver cuánto cobró, cuánto está pendiente y cuántas consultas atendió.

7\. Portal paciente



Debe incluir:



Mis citas.

Próxima cita.

Pre-registro.

Documentos.

Familiares básicos.

Indicaciones compartidas.



Criterio de aceptación:



El paciente puede ver su próxima cita y completar datos previos sin ayuda.

8\. Perfil y contenido del médico



Debe incluir:



Editor de perfil.

Artículos educativos.

Slugs.

SEO metadata.

Vista previa.

Estado draft/published.



Criterio de aceptación:



Un médico puede publicar un artículo básico que aparece en su perfil.

9\. Admin



Debe incluir:



Verificación de médicos.

Gestión de especialidades.

Moderación de reseñas.

Métricas básicas.

Auditoría.



Criterio de aceptación:



Ningún médico aparece como verificado sin aprobación admin.

12\. Integraciones y Lógica Externa

Cloudflare Pages



Uso:



Hosting frontend.

Deploy del Vite app.

Servir assets estáticos.

Cloudflare Workers



Uso:



API principal.

Middleware auth.

Validación con Zod.

RBAC.

Comunicación con Neon.

URLs firmadas para R2.

Endpoints de IA.

Endpoints de recordatorios.

Cloudflare Hyperdrive



Uso:



Conexión desde Workers a Neon.

Pooling/caching.

Reducir latencia y conexiones directas.



Regla:



Todas las queries a Neon deben ser eficientes y paginadas.

Evitar múltiples queries innecesarias por pantalla.

Crear endpoints agregados para dashboard.

Neon PostgreSQL



Uso:



Base de datos transaccional.

Usuarios/perfiles.

Citas.

Expedientes.

Pagos.

Auditoría.

Configuración.



Regla:



No guardar archivos binarios en Neon.

No guardar audios base64 en Neon.

Guardar solo metadata y referencias a R2.

Usar índices para búsqueda y agenda.

Cloudflare R2



Uso:



Fotos de perfil.

Credenciales médicas.

Exámenes adjuntos.

Documentos.

Audios temporales.

PDFs si se generan.



Regla:



Bucket privado.

Acceso por signed URLs temporales.

Raw audio debe eliminarse automáticamente después de un período configurable, por defecto 7 días, salvo que el médico decida conservarlo y exista consentimiento.

Cloudflare Turnstile



Usar en:



Registro.

Login si hay abuso.

Formulario “Quiero unirme como médico”.

Formularios públicos.

Restablecimiento de sesión si aplica.

Cloudflare KV



Uso permitido:



Cache de especialidades.

Cache de perfiles públicos.

Feature flags.

Rate-limit ligero.



Uso prohibido:



Datos clínicos.

Notas médicas.

Datos personales sensibles.

Tokens permanentes.

Cloudflare Queues



Uso:



Procesar transcripción.

Crear borrador IA.

Programar recordatorios internos.

Procesar archivos.

Limpieza de audios expirados.

Cloudflare Cron



Uso:



Revisar citas próximas.

Generar recordatorios in-app.

Marcar recordatorios pendientes.

Limpieza de archivos temporales.

Tareas de mantenimiento.

Workers AI



Uso:



Transcripción de audio.

Estructuración de nota médica.

Resumen no diagnóstico.



Restricciones:



No diagnosticar.

No sugerir tratamientos autónomos.

No firmar recetas.

No aprobar notas.

No reemplazar criterio médico.

Mostrar siempre: “Borrador asistido por IA. Debe ser revisado y aprobado por el médico.”

Servicios excluidos del MVP

WhatsApp Business API automático.

SMS.

Email transaccional a pacientes.

Stripe.

Pasarela de pago local.

Facturación fiscal DGI.

Integración con farmacias.

Integración con laboratorios.

Video consulta propia.

App móvil nativa iOS/Android.

13\. API Contract Inicial



Todas las rutas empiezan con /api.



Auth

GET /api/auth/me

POST /api/auth/logout

GET /api/auth/session



Si se usa Neon Auth, adaptar estas rutas como wrapper para normalizar sesión y rol.



Directorio

GET /api/public/specialties

GET /api/public/doctors

GET /api/public/doctors/:slug

GET /api/public/doctors/:doctorId/availability

GET /api/public/articles

GET /api/public/articles/:slug

Paciente

GET /api/patient/dashboard

GET /api/patient/appointments

POST /api/patient/appointments

PATCH /api/patient/appointments/:id/cancel

PATCH /api/patient/appointments/:id/reschedule

GET /api/patient/family-members

POST /api/patient/family-members

GET /api/patient/documents

POST /api/patient/intake/:appointmentId

Médico

GET /api/doctor/dashboard

GET /api/doctor/profile

PATCH /api/doctor/profile

GET /api/doctor/appointments

POST /api/doctor/appointments

PATCH /api/doctor/appointments/:id/status

GET /api/doctor/patients

GET /api/doctor/patients/:id

GET /api/doctor/medical-records/:patientId

POST /api/doctor/clinical-notes

PATCH /api/doctor/clinical-notes/:id

POST /api/doctor/clinical-notes/:id/approve

POST /api/doctor/prescriptions

GET /api/doctor/payments

POST /api/doctor/payments

GET /api/doctor/finance/summary

GET /api/doctor/services

POST /api/doctor/services

PATCH /api/doctor/services/:id

GET /api/doctor/availability

POST /api/doctor/availability

PATCH /api/doctor/availability/:id

GET /api/doctor/content

POST /api/doctor/content

PATCH /api/doctor/content/:id

Archivos

POST /api/files/sign-upload

POST /api/files/complete-upload

GET /api/files/:id/signed-url

DELETE /api/files/:id

IA

POST /api/ai/transcription-jobs

GET /api/ai/jobs/:id

POST /api/ai/clinical-note-draft

Admin

GET /api/admin/dashboard

GET /api/admin/doctors

GET /api/admin/doctors/:id

PATCH /api/admin/doctors/:id/verification

GET /api/admin/specialties

POST /api/admin/specialties

PATCH /api/admin/specialties/:id

GET /api/admin/reviews

PATCH /api/admin/reviews/:id/moderation

GET /api/admin/content

PATCH /api/admin/content/:id/moderation

GET /api/admin/audit-logs

GET /api/admin/plans

POST /api/admin/plans

PATCH /api/admin/plans/:id

14\. Lineamientos de Diseño UI/UX

Estilo visual



Diseño profesional, médico, moderno y confiable. No debe verse frío ni hospitalario antiguo. Debe inspirarse en la claridad de productos como Jane, SimplePractice, Doctoralia y Doctolib, pero sin copiar marca ni interfaz.



Paleta provisional:



Fondo principal: blanco o gris muy claro.

Primario: azul médico o teal.

Secundario: verde salud suave.

Acentos: azul profundo para confianza.

Alertas: rojo solo para estados críticos.

Éxito: verde moderado.

Pendiente: amarillo suave.



La paleta debe ser fácil de modificar cuando el cliente defina branding.



Tipografía

Usar tipografía limpia y legible.

Tamaños grandes en móvil.

Jerarquía clara.

Formularios médicos con buena separación.

Componentes base



Usar ShadCN/UI:



Button.

Card.

Badge.

Dialog.

Sheet.

Drawer.

Tabs.

Table.

Calendar.

Form.

Input.

Textarea.

Select.

Command.

Popover.

Toast.

Alert.

Skeleton.

Dropdown menu.

UX para paciente



Debe ser simple:



Buscar.

Comparar.

Agendar.

Llenar datos.

Confirmar.



Evitar formularios largos en una sola pantalla. Usar pasos.



UX para médico



Debe ser eficiente:



Ver agenda rápido.

Iniciar consulta rápido.

Guardar nota rápido.

Registrar pago rápido.

Ver ingresos rápido.



El dashboard médico debe priorizar el día actual.



UX móvil



Mobile-first obligatorio.



En móvil usar:



Bottom navigation para paciente y médico.

Botón sticky para “Agendar cita”.

Cards compactas.

Modales tipo sheet.

Formularios por pasos.

CTA visibles.

UX escritorio



En escritorio usar:



Sidebar.

Header con búsqueda/usuario.

Tablas.

Paneles de dos/tres columnas en consulta.

Calendario semanal.

Estados importantes



Cada módulo debe tener:



Loading state.

Empty state.

Error state.

Success toast.

Confirmaciones para acciones destructivas.

Mensajes humanos y claros.

15\. Expediente Clínico: Requisitos Específicos



El expediente clínico debe ser simple, pero serio.



Debe incluir:



Identificación del paciente.

Número de expediente interno.

Médico responsable.

Código profesional/MINSA del médico.

Fecha y hora.

Motivo de consulta.

Historia relevante.

Signos vitales.

Nota SOAP.

Diagnóstico textual.

Plan.

Tratamiento/indicaciones.

Próxima cita.

Firma/sello/código textual del médico.

Historial cronológico.

Impresión tamaño carta.

Impresión



Implementar primero impresión desde HTML con CSS @media print.



Debe verse profesional:



Encabezado.

Logo de clínica/plataforma si existe.

Datos del médico.

Datos del paciente.

Cuerpo clínico.

Pie de página.

Fecha/hora.

Código del médico.

Espacio de firma/sello.



No hacer generación pesada de PDF en Worker en el MVP, para no consumir CPU innecesaria. Permitir “Imprimir / Guardar como PDF” desde navegador.



Bloqueo de nota



Una nota aprobada debe poder bloquearse. Si se requiere corrección:



No editar silenciosamente.

Crear versión o evento de corrección.

Registrar usuario, fecha, motivo y cambios.

16\. IA Médica por Audio

Objetivo



Reducir tiempo administrativo del médico al convertir dictado o audio de consulta en un borrador estructurado.



Flujo

Médico presiona “Dictar nota”.

Graba audio o sube audio.

El archivo va a R2 privado.

Se crea job en ai\_jobs.

Queue procesa transcripción.

Workers AI transcribe.

Workers AI estructura el texto en formato clínico.

El resultado aparece como borrador.

Médico revisa.

Médico edita.

Médico aprueba.

Se guarda como nota clínica.

Reglas críticas

La IA no diagnostica.

La IA no receta.

La IA no aprueba.

El médico siempre revisa.

El borrador debe estar claramente marcado como generado por IA.

Guardar log del modelo usado.

Si falla la IA, permitir escritura manual.

Si se excede cuota gratuita, mostrar mensaje y dejar función manual.

Raw audio debe tener expiración configurable.

Prompt interno sugerido para estructuración



El Worker debe enviar a Workers AI un prompt del tipo:



“Convierte la siguiente transcripción médica en un borrador de nota clínica estructurada. No inventes datos. No agregues diagnósticos ni tratamientos que no estén explícitos. Si falta información, escribe ‘No referido’. Devuelve secciones: Motivo de consulta, Subjetivo, Objetivo, Evaluación, Plan, Indicaciones, Próxima cita sugerida. Este texto será revisado por un médico antes de guardarse.”



17\. Dashboard Financiero

Objetivo



Resolver el dolor explícito del cliente: médicos que terminan el día sin saber cuánto ganaron.



Métricas MVP

Ingresos hoy.

Ingresos semana.

Ingresos mes.

Consultas completadas.

Pacientes nuevos.

Pacientes recurrentes.

Pagos pendientes.

Pagos por método.

Citas canceladas.

No-shows.

Comisión plataforma estimada.

Ticket promedio.

Filtros

Fecha.

Servicio.

Médico.

Método de pago.

Estado de pago.

Ubicación.

Exportación

CSV.

Vista imprimible.



No incluir contabilidad fiscal avanzada en MVP.



18\. Perfil Médico Público



El perfil médico es clave para vender la app a médicos.



Debe transmitir:



Profesionalismo.

Confianza.

Experiencia.

Verificación.

Facilidad para agendar.

Secciones

Foto.

Nombre.

Especialidad.

Badge verificado.

Código profesional visible si el médico lo acepta.

Bio.

Años de experiencia.

Hospitales/clínicas.

Servicios.

Precios desde.

Ubicaciones.

Horarios.

Reseñas.

Artículos.

CTA agendar.

SEO



Cada perfil debe tener:



Slug legible.

Meta title.

Meta description.

Open Graph title.

Open Graph image.

Sitemap dinámico futuro.

Robots.txt.



Para MVP con Vite SPA, implementar metadata básica y slugs. Para SEO avanzado, dejar preparada futura capa de prerender/SSR con Cloudflare Workers.



19\. Contenido Educativo

Objetivo



Ayudar al médico a atraer pacientes orgánicamente.



Funciones

Crear artículo.

Editar artículo.

Publicar/despublicar.

Asignar especialidad.

Imagen portada.

SEO title.

SEO description.

CTA automático a agendar.

Ejemplos de artículos

“¿Cuándo visitar a un gastroenterólogo por reflujo?”

“Señales de alarma en fiebre infantil.”

“Control de diabetes: cuándo consultar.”

“Dolor de rodilla: causas comunes.”

Restricciones

El contenido debe incluir disclaimer: “Este contenido es informativo y no reemplaza una consulta médica.”

Admin puede moderar o despublicar.

20\. Reseñas y Reputación

MVP



Permitir reseñas solo después de cita completada.



Campos:



Rating 1–5.

Comentario.

Estado moderado.



Reglas:



No permitir reseñas anónimas públicas sin control.

No permitir reseña sin cita.

Admin modera.

Médico puede reportar, pero no eliminar directamente.

Mostrar promedio y cantidad.

21\. Recordatorios

MVP sin servicios externos pagos



Implementar:



Notificaciones in-app.

Badge de recordatorio.

Cron que marca recordatorios pendientes.

Botón para abrir WhatsApp con mensaje prellenado desde dashboard del médico/asistente.

Opcional: Web Push si se implementa PWA y el usuario otorga permiso.

Mensajes sugeridos



Para paciente:



“Hola \[Nombre], te recordamos tu cita con Dr./Dra. \[Médico] el \[día] a las \[hora] en \[ubicación]. Puedes confirmar o reprogramar desde la plataforma.”



Para médico/asistente:



“Cita próxima: \[Paciente] con \[Servicio] a las \[hora]. Pre-registro: completo/incompleto.”



Fuera del MVP

WhatsApp API automático.

SMS automático.

Email automático a pacientes.

22\. Alcance del Proyecto

Incluido en MVP

Landing pública.

Directorio médico.

Perfil público médico.

Registro/login.

Roles paciente, médico, asistente, admin.

Configuración de médico.

Verificación de credenciales por admin.

Especialidades.

Servicios/precios.

Disponibilidad.

Agenda.

Agendamiento por paciente.

Citas manuales por médico/asistente.

Pre-registro.

Archivos adjuntos en R2.

Expediente clínico básico.

Nota SOAP.

Impresión de expediente/nota.

Dictado de nota médica con IA como beta.

Registro manual de pagos.

Dashboard financiero.

Contenido educativo.

Reseñas verificadas por cita.

Auditoría básica.

Notificaciones in-app.

Recordatorio asistido por WhatsApp.

Panel admin.

Diseño responsive mobile-first.

Excluido del MVP

App nativa iOS/Android.

Marketplace completo de farmacias.

Inventario de medicamentos en tiempo real.

Delivery.

Integración con laboratorios.

Facturación electrónica fiscal DGI.

Integración RUC automática.

Pasarela de pago online.

Cashback real.

Pagos a referidos.

SMS.

Email transaccional a pacientes.

WhatsApp Business API automático.

Teleconsulta con video propio.

Integración con aseguradoras.

Integración hospitalaria.

Interoperabilidad HL7/FHIR avanzada.

EHR hospitalario completo.

Diagnóstico por IA.

Recomendación automática de tratamientos.

Soporte multi-país.

23\. Fases Posteriores

Fase 2

WhatsApp Business API.

Email transaccional si se aprueba plan pago.

Pago online local.

Anticipo para reducir no-shows.

Lista de espera.

Promociones médicas.

Reportes avanzados.

Planes de suscripción reales.

Comisión automatizada.

SEO avanzado con prerender/SSR.

Fase 3

Farmacias aliadas.

Catálogo de medicamentos.

Receta enviada a farmacia.

Solicitud de delivery.

Laboratorios aliados.

Resultados de laboratorio.

Teleconsulta por video.

App móvil nativa.

Fase 4

Facturación fiscal validada.

Integración con aseguradoras.

Analytics avanzado.

Marketplace nacional por departamentos.

Sistema de referidos/cashback.

FHIR/interoperabilidad.

24\. Criterios Globales de Aceptación



El MVP se considera exitoso si:



Un paciente puede encontrar y agendar con un médico verificado desde móvil.

Un paciente puede completar pre-registro antes de la cita.

Un médico puede configurar horarios, servicios y precios.

Un médico puede ver su agenda diaria.

Un médico puede iniciar consulta desde una cita.

Un médico puede crear nota clínica imprimible.

Un médico puede dictar una nota y recibir borrador editable.

Un médico puede registrar pago.

El dashboard muestra ingresos del día correctamente.

El admin puede verificar médicos.

Los perfiles públicos muestran verificación y CTA de agendar.

Los datos clínicos no son accesibles públicamente.

El frontend no expone credenciales de Neon.

Los archivos privados se sirven con URLs temporales.

Las acciones clínicas críticas quedan auditadas.

El diseño funciona bien en móvil y escritorio.

Si se excede una cuota gratuita de Cloudflare/Neon, la app debe fallar con mensaje claro y no perder datos.

25\. Requisitos No Funcionales

Rendimiento

Cargar páginas públicas rápido.

Cachear perfiles públicos y especialidades.

Paginar listados.

Debounce en búsquedas.

No hacer más queries de las necesarias.

Usar endpoints agregados para dashboards.

Evitar server-side PDF pesado en Worker.

Seguridad

RBAC estricto.

Turnstile en formularios sensibles.

Cookies seguras.

No tokens en localStorage.

No PHI en logs.

Audit log.

Signed URLs.

Validación Zod en frontend y backend.

Sanitizar HTML en artículos.

Privacidad

Consentimiento de tratamiento de datos.

Consentimiento de IA.

Política de privacidad.

Términos de uso.

Derecho de acceso/rectificación.

No usar datos clínicos para publicidad.

No compartir datos clínicos entre médicos sin autorización.

Escalabilidad

Diseñar para piloto gratuito.

Mantener separación clara para migrar a planes pagos.

No depender de límites Free para producción masiva.

Preparar feature flags para apagar IA o recordatorios si se alcanza cuota.

26\. Métricas de Producto



Medir:



Médicos registrados.

Médicos verificados.

Perfiles publicados.

Pacientes registrados.

Citas agendadas.

Citas completadas.

No-shows.

Citas canceladas.

Pre-registros completados.

Tiempo promedio de agendamiento.

Ingresos registrados por médico.

Uso de dictado IA.

Notas clínicas creadas.

Artículos publicados.

Reviews publicadas.

Conversión perfil → cita.



No registrar eventos que contengan datos clínicos sensibles en herramientas analytics públicas.



27\. Monetización Preparada en Datos



Aunque el MVP no cobre automáticamente, debe dejar preparado:



Plan gratuito.

Plan mensual médico.

Plan anual médico.

Comisión por cita.

Comisión exonerada.

Comisión pendiente.

Servicios de marketing opcionales.

Referidos futuros.



No implementar cobro automático en MVP.



28\. Mensajes de Posicionamiento dentro de la App



Para médicos:



“Organiza tu consulta, agenda pacientes, documenta mejor y sabe cuánto ganas cada día.”



“Tu perfil médico trabaja por ti incluso cuando no estás respondiendo mensajes.”



“Menos desorden administrativo. Más tiempo para tus pacientes.”



Para pacientes:



“Encuentra médicos verificados y agenda tu cita en minutos.”



“Conoce disponibilidad, ubicación y precio antes de agendar.”



“Tu información lista antes de llegar a consulta.”



29\. Restricciones



No usar:



Supabase.

Firebase.

Clerk.

Auth0.

Vercel Functions.

AWS.

S3.

Stripe.

Twilio.

SendGrid.

Prisma si complica Workers.

Base64 para archivos.

Datos clínicos en localStorage.

Datos clínicos en KV.

Diagnóstico por IA.

Recetas automáticas por IA.



Usar:



React.

TypeScript.

Tailwind.

ShadCN.

Vite.

Cloudflare Workers.

Cloudflare Pages.

Cloudflare R2.

Cloudflare Hyperdrive.

Cloudflare Turnstile.

Cloudflare Workers AI.

Cloudflare Queues.

Cloudflare Cron.

Neon PostgreSQL.

Neon Auth si se acepta.

Drizzle ORM.

Zod.

TanStack Query.

30\. Nota Final — Chat Mode



Antes de generar código, debes leer este PRD completo y confirmar en modo conversación que entiendes:



Que es una aplicación médica para Nicaragua.

Que el producto principal es un Consultorio OS + Directorio Médico Verificado.

Que el MVP debe resolver agenda, pre-registro, expediente, caja, perfil público y dashboard financiero.

Que no se debe usar Supabase.

Que el backend debe usar Cloudflare Free y Neon Free.

Que Neon es la base de datos principal.

Que R2 se usa para archivos.

Que Workers AI solo asiste, no diagnostica.

Que no hay email/SMS/WhatsApp automático en MVP por restricción de stack gratuito.

Que los datos clínicos requieren seguridad, consentimiento, roles y auditoría.



Después de confirmar entendimiento, comienza por construir primero el diseño frontend mobile-first con datos mock realistas, luego la arquitectura backend y después la conexión real a Neon/Cloudflare.

