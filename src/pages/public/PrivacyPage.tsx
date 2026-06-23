export default function PrivacyPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold mb-8">Política de Privacidad</h1>
        <div className="prose prose-sm max-w-none space-y-6 text-[var(--color-text-secondary)]">
          <p><strong>Última actualización:</strong> junio 2026</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">1. Información que recopilamos</h2>
          <p>Recopilamos información que usted nos proporciona directamente: nombre, correo electrónico, teléfono, historial médico y datos de citas. También recopilamos datos de uso automático como dirección IP, tipo de dispositivo y páginas visitadas.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">2. Uso de la información</h2>
          <p>Utilizamos su información para: proporcionar y mejorar nuestros servicios, gestionar su cuenta, enviar notificaciones sobre citas, y comunicarnos con usted sobre actualizaciones de la Plataforma.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">3. Datos médicos</h2>
          <p>Sus datos médicos son tratados con la más alta confidencialidad. Solo son compartidos con el médico que usted elige para su consulta. Cumplimos con la Ley General de Salud de Nicaragua y las normas de protección de datos aplicables.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">4. Compartir información</h2>
          <p>No vendemos sus datos personales. Compartimos información solo con: médicos que usted elige para consulta, proveedores de servicios técnicos que operan bajo acuerdos de confidencialidad, y autoridades legales cuando sea requerido por ley.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">5. Seguridad</h2>
          <p>Implementamos medidas de seguridad técnicas y organizativas para proteger sus datos, incluyendo cifrado en tránsito y reposo, controles de acceso y auditorías regulares.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">6. Sus derechos</h2>
          <p>Usted tiene derecho a: acceder a sus datos personales, corregir datos inexactos, solicitar la eliminación de sus datos, y oponerse al procesamiento de sus datos. Para ejercer estos derechos, contáctenos en <a href="mailto:privacidad@consultaos.ni" className="text-[var(--color-primary)] hover:underline">privacidad@consultaos.ni</a>.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">7. Retención de datos</h2>
          <p>Retenemos sus datos mientras su cuenta esté activa o según sea necesario para proporcionar servicios. Los datos médicos se retienen según lo exija la legislación nicaragüense.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">8. Contacto</h2>
          <p>Para preguntas sobre esta política, contáctenos en <a href="mailto:privacidad@consultaos.ni" className="text-[var(--color-primary)] hover:underline">privacidad@consultaos.ni</a>.</p>
        </div>
      </div>
    </div>
  );
}
