import { useParams, Link } from 'react-router-dom';
import { ChevronRight, Calendar, User, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { articles } from '@/data/mock-doctors';
import { formatDate, getInitials } from '@/lib/utils';

export default function ArticlePage() {
  const { slug } = useParams();
  const article = articles.find(a => a.slug === slug) || articles[0];

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)] mb-8">
          <Link to="/" className="hover:text-[var(--color-primary)]">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[var(--color-text)]">Artículo</span>
        </div>

        <article>
          <Badge className="mb-4 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0">Artículo Médico</Badge>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold leading-tight">{article.title}</h1>
          <p className="mt-4 text-lg text-[var(--color-text-secondary)]">{article.excerpt}</p>

          {/* Author card */}
          <div className="mt-6 flex items-center gap-4 p-4 bg-white rounded-xl border border-[var(--color-border)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-bold">
              {getInitials(article.doctorName || '')}
            </div>
            <div>
              <p className="font-medium text-sm">{article.doctorName}</p>
              <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)] mt-0.5">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(article.publishedAt || article.createdAt)}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />5 min de lectura</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="mt-8 prose prose-sm max-w-none">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[var(--color-border)]">
              <p className="text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-line">{article.body}</p>

              <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    <strong>Aviso médico:</strong> Este contenido es informativo y no reemplaza una consulta médica profesional. Si tenés síntomas, consultá a un especialista.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-8 p-6 bg-[var(--color-primary)]/5 rounded-2xl border border-[var(--color-primary)]/20 text-center">
            <h3 className="font-heading font-semibold text-lg mb-2">¿Necesitás consultar con {article.doctorName}?</h3>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">Agendá tu cita ahora y recibí atención profesional</p>
            <Link to="/medicos">
              <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white rounded-xl px-8">
                Agendar Cita
              </Button>
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
