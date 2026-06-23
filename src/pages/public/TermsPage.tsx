export default function TermsPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold mb-8">Términos de Uso</h1>
        <div className="prose prose-sm max-w-none space-y-6 text-[var(--color-text-secondary)]">
          <p><strong>Última actualización:</strong> junio 2026</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">1. Aceptación de los términos</h2>
          <p>Al acceder y utilizar ConsultaOS ("la Plataforma"), usted acepta estar sujeto a estos Términos de Uso. Si no está de acuerdo con alguno de estos términos, no utilice la Plataforma.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">2. Descripción del servicio</h2>
          <p>ConsultaOS es una plataforma digital que conecta pacientes con médicos verificados en Nicaragua. Facilitamos la búsqueda de profesionales de salud, agendamiento de citas y gestión de historial médico.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">3. Elegibilidad</h2>
          <p>Para utilizar la Plataforma, usted debe tener al menos 18 años de edad o contar con el consentimiento de un padre o tutor legal. Los médicos deben contar con licencia vigente para ejercer en Nicaragua.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">4. Cuentas de usuario</h2>
          <p>Usted es responsable de mantener la confidencialidad de su cuenta y contraseña. Notifique inmediatamente cualquier uso no autorizado de su cuenta.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">5. Uso médico</h2>
          <p>ConsultaOS NO es un servicio de emergencia. En caso de emergencia médica, llame al 128 (Cruz Roja) o acuda al centro de salud más cercano. La información proporcionada en la Plataforma no sustituye el consejo médico profesional.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">6. Privacidad</h2>
          <p>El uso de sus datos personales se rige por nuestra Política de Privacidad, disponible en <a href="/privacidad" className="text-[var(--color-primary)] hover:underline">/privacidad</a>.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">7. Modificaciones</h2>
          <p>Nos reservamos el derecho de modificar estos términos en cualquier momento. Los cambios serán efectivos inmediatamente después de su publicación en la Plataforma.</p>
          <h2 className="font-heading text-xl font-semibold text-[var(--color-text)] mt-8">8. Contacto</h2>
          <p>Para preguntas sobre estos términos, contáctenos en <a href="mailto:legal@consultaos.ni" className="text-[var(--color-primary)] hover:underline">legal@consultaos.ni</a>.</p>
        </div>
      </div>
    </div>
  );
}
