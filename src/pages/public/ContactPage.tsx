import { useState, type FormEvent } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate sending
    await new Promise(r => setTimeout(r, 1000));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Contacto</h1>
          <p className="mt-3 text-[var(--color-text-secondary)] max-w-xl mx-auto">
            ¿Tenés preguntas, sugerencias o necesitás ayuda? Escribinos y te responderemos lo antes posible.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact info */}
          <div className="space-y-4">
            <Card className="border-[var(--color-border)]">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 shrink-0">
                  <Mail className="h-5 w-5 text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Email</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">info@consultaos.ni</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[var(--color-border)]">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 shrink-0">
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">WhatsApp</h3>
                  <a href="https://wa.me/50588001234" target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-600 hover:underline mt-0.5 block">
                    +505 8800-1234
                  </a>
                </div>
              </CardContent>
            </Card>
            <Card className="border-[var(--color-border)]">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 shrink-0">
                  <MapPin className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Ubicación</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">Managua, Nicaragua</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <Card className="border-[var(--color-border)]">
              <CardContent className="p-8">
                {sent ? (
                  <div className="text-center py-8">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50">
                      <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                    </div>
                    <h3 className="font-heading text-lg font-semibold">Mensaje enviado</h3>
                    <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Te responderemos en un plazo de 24-48 horas.</p>
                    <Button variant="outline" className="mt-6 rounded-xl" onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                      Enviar otro mensaje
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Nombre</Label>
                        <Input id="name" className="mt-1.5" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" className="mt-1.5" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="subject">Asunto</Label>
                      <Input id="subject" className="mt-1.5" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required />
                    </div>
                    <div>
                      <Label htmlFor="message">Mensaje</Label>
                      <Textarea id="message" className="mt-1.5 min-h-[120px]" value={form.message} onChange={e => setForm({...form, message: e.target.value})} required />
                    </div>
                    <Button type="submit" className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl h-12" disabled={loading}>
                      <Send className="h-4 w-4 mr-2" />
                      {loading ? 'Enviando...' : 'Enviar mensaje'}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
