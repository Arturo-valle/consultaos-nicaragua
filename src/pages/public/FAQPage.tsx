import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const faqs = [
  { q: '¿Cómo agendo una cita?', a: 'Buscá tu médico en el directorio, seleccioná el horario disponible y completá el pre-registro. Recibirás una confirmación por email y WhatsApp.' },
  { q: '¿Los médicos están verificados?', a: 'Sí. Todos los médicos en ConsultaOS pasan por un proceso de verificación que incluye validación de título profesional y código MINSA.' },
  { q: '¿Puedo cancelar una cita?', a: 'Sí, podés cancelar tu cita desde tu panel de paciente hasta 2 horas antes del horario programado sin ningún cargo.' },
  { q: '¿Ofrecen consultas virtuales?', a: 'Muchos de nuestros médicos ofrecen consultas por videollamada. Buscá el badge "Virtual" en el perfil del médico.' },
  { q: '¿Cuánto cuesta usar ConsultaOS?', a: 'Para pacientes, el uso de la plataforma es gratuito. Cada médico define sus propios precios de consulta.' },
  { q: '¿Cómo me registro como médico?', a: 'Hacé clic en "Soy Médico" en la parte superior, completá tus datos y enviá tu solicitud. Te contactaremos para verificar tus credenciales.' },
  { q: '¿Es seguro mis datos médicos?', a: 'Absolutamente. Utilizamos cifrado de extremo a extremo y cumplimos con las normas de protección de datos vigentes en Nicaragua.' },
  { q: '¿Puedo agendar para un familiar?', a: 'Sí. Desde tu panel de paciente podés agregar familiares y agendar citas a su nombre.' },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Preguntas frecuentes</h1>
          <p className="mt-3 text-[var(--color-text-secondary)]">
            Encontrá respuestas a las consultas más comunes sobre ConsultaOS
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <Card key={i} className="border-[var(--color-border)]">
              <CardContent className="p-0">
                <button
                  className="flex w-full items-center justify-between p-5 text-left"
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  aria-expanded={openIndex === i}
                >
                  <span className="font-medium text-sm pr-4">{faq.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
                </button>
                {openIndex === i && (
                  <div className="px-5 pb-5 -mt-2">
                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
