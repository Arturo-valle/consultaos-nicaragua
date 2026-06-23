import type { Specialty, Doctor, Location, Service, Review, ContentPost } from './types';

// ============================================================
// SPECIALTIES
// ============================================================
export const specialties: Specialty[] = [
  { id: 's1', name: 'Medicina General', slug: 'medicina-general', description: 'Atención primaria y preventiva', icon: 'Stethoscope', isActive: true, doctorCount: 45 },
  { id: 's2', name: 'Pediatría', slug: 'pediatria', description: 'Salud infantil y adolescente', icon: 'Baby', isActive: true, doctorCount: 32 },
  { id: 's3', name: 'Ginecología', slug: 'ginecologia', description: 'Salud reproductiva femenina', icon: 'Heart', isActive: true, doctorCount: 28 },
  { id: 's4', name: 'Cardiología', slug: 'cardiologia', description: 'Enfermedades del corazón', icon: 'HeartPulse', isActive: true, doctorCount: 18 },
  { id: 's5', name: 'Dermatología', slug: 'dermatologia', description: 'Cuidado de la piel', icon: 'Sparkles', isActive: true, doctorCount: 15 },
  { id: 's6', name: 'Traumatología', slug: 'traumatologia', description: 'Huesos, articulaciones y lesiones', icon: 'Bone', isActive: true, doctorCount: 12 },
  { id: 's7', name: 'Oftalmología', slug: 'oftalmologia', description: 'Salud visual', icon: 'Eye', isActive: true, doctorCount: 10 },
  { id: 's8', name: 'Odontología', slug: 'odontologia', description: 'Salud dental y oral', icon: 'Smile', isActive: true, doctorCount: 38 },
  { id: 's9', name: 'Psicología', slug: 'psicologia', description: 'Salud mental y bienestar', icon: 'Brain', isActive: true, doctorCount: 22 },
  { id: 's10', name: 'Nutrición', slug: 'nutricion', description: 'Alimentación saludable', icon: 'Apple', isActive: true, doctorCount: 14 },
  { id: 's11', name: 'Urología', slug: 'urologia', description: 'Salud del sistema urinario', icon: 'Droplets', isActive: true, doctorCount: 8 },
  { id: 's12', name: 'Gastroenterología', slug: 'gastroenterologia', description: 'Sistema digestivo', icon: 'Pill', isActive: true, doctorCount: 9 },
];

// ============================================================
// DOCTORS
// ============================================================
const locations: Location[] = [
  { id: 'l1', clinicName: 'Consultorio Centro Médico Vivian Pellas', address: 'Carretera a Masaya, Km 9.5', city: 'Managua', googleMapsUrl: 'https://maps.google.com', phone: '2255-0100', roomOrFloor: 'Consultorio 305', isPrimary: true, instructions: 'Tercer piso, consultorio 305' },
  { id: 'l2', clinicName: 'Hospital Bautista', address: 'Barrio Largaespada', city: 'Managua', googleMapsUrl: 'https://maps.google.com', phone: '2249-3900', roomOrFloor: 'Segundo nivel', isPrimary: false, instructions: 'Segundo nivel, ala norte' },
  { id: 'l3', clinicName: 'Clínica Multidisciplinaria', address: 'De la Rotonda El Güegüense 1c al sur', city: 'Managua', googleMapsUrl: 'https://maps.google.com', phone: '2270-1234', roomOrFloor: 'Consultorio 12', isPrimary: true, instructions: 'Planta baja, consultorio 12' },
];

const services: Service[] = [
  { id: 'sv1', name: 'Consulta General', description: 'Consulta médica general con examen físico', durationMinutes: 30, price: 500, currency: 'NIO', modality: 'in_person', isActive: true },
  { id: 'sv2', name: 'Consulta de Seguimiento', description: 'Control y seguimiento de tratamiento', durationMinutes: 20, price: 350, currency: 'NIO', modality: 'both', isActive: true },
  { id: 'sv3', name: 'Consulta Pediátrica', description: 'Consulta especializada para niños', durationMinutes: 30, price: 600, currency: 'NIO', modality: 'in_person', isActive: true },
  { id: 'sv4', name: 'Consulta Virtual', description: 'Consulta por videollamada', durationMinutes: 20, price: 400, currency: 'NIO', modality: 'virtual', isActive: true },
  { id: 'sv5', name: 'Procedimiento Menor', description: 'Procedimientos ambulatorios', durationMinutes: 45, price: 1200, currency: 'NIO', modality: 'in_person', isActive: true },
  { id: 'sv6', name: 'Valoración Cardiológica', description: 'Evaluación completa del sistema cardiovascular', durationMinutes: 45, price: 1000, currency: 'NIO', modality: 'in_person', isActive: true },
  { id: 'sv7', name: 'Limpieza Facial', description: 'Limpieza profunda y tratamiento dermatológico', durationMinutes: 60, price: 800, currency: 'NIO', modality: 'in_person', isActive: true },
  { id: 'sv8', name: 'Control Prenatal', description: 'Seguimiento integral del embarazo', durationMinutes: 30, price: 600, currency: 'NIO', modality: 'in_person', isActive: true },
];

export const doctors: Doctor[] = [
  {
    id: 'd1', userId: 'u1', publicSlug: 'dra-maria-elena-garcia', displayName: 'Dra. María Elena García López',
    professionalTitle: 'Médica Pediatra — Neonatología', bio: 'Especialista en pediatría y neonatología con 15 años de experiencia. Atención integral de niños desde recién nacidos hasta adolescentes. Enfoque en medicina preventiva y desarrollo infantil.',
    yearsExperience: 15, minsaCode: 'MINSA-2009-4521', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 600, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: true,
    whatsappNumber: '50588001234', rating: 4.9, reviewCount: 127,
    specialties: ['Pediatría', 'Neonatología'],
    locations: [locations[0], locations[1]],
    services: [services[2], services[1], services[3]],
    articles: [],
  },
  {
    id: 'd2', userId: 'u2', publicSlug: 'dr-carlos-martinez', displayName: 'Dr. Carlos Alberto Martínez Rivera',
    professionalTitle: 'Médico Cardiólogo — Medicina Interna', bio: 'Cardiólogo intervencionista con formación en México y Estados Unidos. Especialista en prevención cardiovascular, hipertensión arterial y manejo de insuficiencia cardíaca.',
    yearsExperience: 20, minsaCode: 'MINSA-2006-1893', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 1000, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: false,
    whatsappNumber: '50588112233', rating: 4.8, reviewCount: 89,
    specialties: ['Cardiología', 'Medicina Interna'],
    locations: [locations[0]],
    services: [services[5], services[1], services[3]],
    articles: [],
  },
  {
    id: 'd3', userId: 'u3', publicSlug: 'dra-ana-sofia-ramirez', displayName: 'Dra. Ana Sofía Ramírez Herrera',
    professionalTitle: 'Médica Dermatóloga — Estética Médica', bio: 'Dermatóloga certificada con especialización en dermatología clínica y estética. Tratamiento de acné, psoriasis, dermatitis y procedimientos estéticos.',
    yearsExperience: 12, minsaCode: 'MINSA-2014-7801', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 800, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: true,
    whatsappNumber: '50588223344', rating: 4.7, reviewCount: 64,
    specialties: ['Dermatología'],
    locations: [locations[2]],
    services: [services[6], services[1], services[3]],
    articles: [],
  },
  {
    id: 'd4', userId: 'u4', publicSlug: 'dr-roberto-chamorro', displayName: 'Dr. Roberto Chamorro Benavides',
    professionalTitle: 'Médico Ginecólogo — Obstetricia', bio: 'Ginecólogo obstetra con amplia experiencia en control prenatal, parto humanizado y cirugía ginecológica. Atención cálida y profesional.',
    yearsExperience: 18, minsaCode: 'MINSA-2008-3345', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 700, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: false,
    whatsappNumber: '50588334455', rating: 4.9, reviewCount: 156,
    specialties: ['Ginecología', 'Obstetricia'],
    locations: [locations[1]],
    services: [services[7], services[1]],
    articles: [],
  },
  {
    id: 'd5', userId: 'u5', publicSlug: 'dra-lucia-tellez', displayName: 'Dra. Lucía Téllez Montoya',
    professionalTitle: 'Médica General — Medicina Familiar', bio: 'Médica general con enfoque familiar. Atención de adultos y niños, manejo de enfermedades crónicas, chequeos preventivos y telemedicina.',
    yearsExperience: 8, minsaCode: 'MINSA-2018-9102', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 500, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: true,
    whatsappNumber: '50588445566', rating: 4.6, reviewCount: 43,
    specialties: ['Medicina General'],
    locations: [locations[2]],
    services: [services[0], services[1], services[3]],
    articles: [],
  },
  {
    id: 'd6', userId: 'u6', publicSlug: 'dr-ivan-sequeira', displayName: 'Dr. Iván Sequeira Orozco',
    professionalTitle: 'Médico Traumatólogo — Ortopedia', bio: 'Traumatólogo ortopedista especializado en lesiones deportivas, fracturas y cirugía artroscópica. Atleta retirado que entiende las necesidades deportivas.',
    yearsExperience: 14, minsaCode: 'MINSA-2012-5567', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 900, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: false,
    whatsappNumber: '50588556677', rating: 4.8, reviewCount: 72,
    specialties: ['Traumatología', 'Ortopedia'],
    locations: [locations[0]],
    services: [services[4], services[1]],
    articles: [],
  },
  {
    id: 'd7', userId: 'u7', publicSlug: 'dra-patricia-aguilar', displayName: 'Dra. Patricia Aguilar Vargas',
    professionalTitle: 'Psicóloga Clínica — Terapia Cognitiva', bio: 'Psicóloga clínica especializada en terapia cognitivo-conductual. Tratamiento de ansiedad, depresión, estrés y trastornos del ánimo. Ambiente seguro y confidencial.',
    yearsExperience: 10, minsaCode: 'PSI-2016-2234', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 600, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: true,
    whatsappNumber: '50588667788', rating: 4.9, reviewCount: 95,
    specialties: ['Psicología'],
    locations: [locations[2]],
    services: [services[0], services[3]],
    articles: [],
  },
  {
    id: 'd8', userId: 'u8', publicSlug: 'dr-miguel-angel-torres', displayName: 'Dr. Miguel Ángel Torres Solano',
    professionalTitle: 'Médico Oftalmólogo — Cirugía Refractiva', bio: 'Oftalmólogo con subespecialización en cirugía refractiva y retina médica. Diagnóstico y tratamiento de enfermedades oculares con tecnología avanzada.',
    yearsExperience: 16, minsaCode: 'MINSA-2010-6678', verificationStatus: 'verified',
    avatarUrl: '', coverImageUrl: '', defaultConsultationPrice: 800, currency: 'NIO',
    acceptsOnlineBooking: true, acceptsInPerson: true, acceptsVirtual: false,
    whatsappNumber: '50588778899', rating: 4.7, reviewCount: 58,
    specialties: ['Oftalmología'],
    locations: [locations[0]],
    services: [services[0], services[4]],
    articles: [],
  },
];

// ============================================================
// REVIEWS
// ============================================================
export const reviews: Review[] = [
  { id: 'r1', doctorId: 'd1', patientId: 'p1', rating: 5, comment: 'Excelente atención con mi bebé. La Dra. García es muy paciente y profesional. Siempre explica todo con claridad.', status: 'published', createdAt: '2025-05-20T10:00:00Z', patientName: 'María C.' },
  { id: 'r2', doctorId: 'd1', patientId: 'p2', rating: 5, comment: 'La mejor pediatra de Managua. Mis hijos la adoran y yo confío plenamente en su criterio.', status: 'published', createdAt: '2025-05-15T14:30:00Z', patientName: 'Carolina R.' },
  { id: 'r3', doctorId: 'd1', patientId: 'p3', rating: 4, comment: 'Muy buena atención, solo que a veces hay que esperar un poco. Pero vale la pena.', status: 'published', createdAt: '2025-05-10T09:00:00Z', patientName: 'Laura M.' },
  { id: 'r4', doctorId: 'd2', patientId: 'p4', rating: 5, comment: 'El Dr. Martínez me salvó la vida. Detectó un problema cardíaco que otros médicos no vieron.', status: 'published', createdAt: '2025-05-18T11:00:00Z', patientName: 'Jorge P.' },
  { id: 'r5', doctorId: 'd2', patientId: 'p5', rating: 5, comment: 'Muy profesional y detallista. Me explicó todo sobre mi tratamiento cardíaco.', status: 'published', createdAt: '2025-05-12T16:00:00Z', patientName: 'Pedro L.' },
  { id: 'r6', doctorId: 'd3', patientId: 'p6', rating: 5, comment: 'Mi piel nunca se había visto tan bien. La Dra. Ramírez es increíble.', status: 'published', createdAt: '2025-05-22T08:00:00Z', patientName: 'Sofía A.' },
  { id: 'r7', doctorId: 'd4', patientId: 'p7', rating: 5, comment: 'El Dr. Chamorro me acompañó durante todo mi embarazo. Excelente profesional y ser humano.', status: 'published', createdAt: '2025-05-19T13:00:00Z', patientName: 'Daniela G.' },
  { id: 'r8', doctorId: 'd7', patientId: 'p8', rating: 5, comment: 'La terapia con la Dra. Aguilar ha transformado mi vida. Muy empática y profesional.', status: 'published', createdAt: '2025-05-21T10:30:00Z', patientName: 'Andrea V.' },
];

// ============================================================
// ARTICLES
// ============================================================
export const articles: ContentPost[] = [
  {
    id: 'a1', doctorId: 'd1', title: 'Señales de alarma en fiebre infantil', slug: 'senales-alarma-fiebre-infantil',
    excerpt: 'Conoce cuándo la fiebre en tu hijo requiere atención médica urgente y cuándo puedes manejarla en casa.',
    body: 'La fiebre es una de las consultas más frecuentes en pediatría. Es importante saber que la fiebre en sí misma no es una enfermedad, sino un síntoma de que el cuerpo está luchando contra una infección. Sin embargo, hay señales que los padres deben conocer para actuar rápidamente.',
    status: 'published', publishedAt: '2025-05-10T08:00:00Z', createdAt: '2025-05-08T10:00:00Z',
    doctorName: 'Dra. María Elena García López', doctorAvatar: '',
  },
  {
    id: 'a2', doctorId: 'd2', title: 'Control de hipertensión: guía práctica', slug: 'control-hipertension-guia',
    excerpt: 'Aprende a monitorear tu presión arterial y cuándo consultar a un cardiólogo.',
    body: 'La hipertensión arterial es uno de los principales factores de riesgo cardiovascular en Nicaragua. Muchas personas viven con hipertensión sin saberlo, lo que aumenta el riesgo de infartos y derrames cerebrales.',
    status: 'published', publishedAt: '2025-05-05T08:00:00Z', createdAt: '2025-05-03T10:00:00Z',
    doctorName: 'Dr. Carlos Alberto Martínez Rivera', doctorAvatar: '',
  },
  {
    id: 'a3', doctorId: 'd3', title: 'Cuidados básicos para una piel sana', slug: 'cuidados-basicos-piel-sana',
    excerpt: 'Rutina diaria de cuidado dermatológico adaptada al clima tropical de Nicaragua.',
    body: 'El clima tropical de Nicaragua presenta desafíos únicos para la salud de nuestra piel. La humedad alta, el sol intenso y la contaminación pueden causar problemas como acné, manchas y envejecimiento prematuro.',
    status: 'published', publishedAt: '2025-04-28T08:00:00Z', createdAt: '2025-04-25T10:00:00Z',
    doctorName: 'Dra. Ana Sofía Ramírez Herrera', doctorAvatar: '',
  },
  {
    id: 'a4', doctorId: 'd7', title: 'Manejo del estrés en tiempos difíciles', slug: 'manejo-estres-tiempos-dificiles',
    excerpt: 'Estrategias prácticas basadas en evidencia para manejar la ansiedad y el estrés diario.',
    body: 'El estrés crónico afecta no solo nuestra salud mental, sino también nuestra salud física. En Nicaragua, factores como la situación económica, el tráfico y la inseguridad pueden contribuir al estrés diario.',
    status: 'published', publishedAt: '2025-04-20T08:00:00Z', createdAt: '2025-04-18T10:00:00Z',
    doctorName: 'Dra. Patricia Aguilar Vargas', doctorAvatar: '',
  },
];
