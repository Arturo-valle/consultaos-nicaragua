import { Link } from 'react-router-dom';
import { Stethoscope, Baby, Heart, HeartPulse, Sparkles, Eye, Brain, Smile } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApi } from '@/lib/hooks';
import { api } from '@/lib/api';
import type { Specialty } from '@/data/types';
import { specialties as fallbackSpecialties } from '@/data/mock-doctors';

const iconMap: Record<string, React.ElementType> = {
  Stethoscope, Baby, Heart, HeartPulse, Sparkles, Eye, Brain, Smile,
};

export default function SpecialtiesPage() {
  const { data: apiSpecialties, loading } = useApi<Specialty[]>(() => api.getSpecialties(), []);
  const specialties = apiSpecialties && apiSpecialties.length > 0 ? apiSpecialties : fallbackSpecialties;

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Especialidades médicas</h1>
          <p className="mt-3 text-[var(--color-text-secondary)] max-w-xl mx-auto">
            Encontrá el especialista que necesitás entre nuestras {specialties.length} especialidades disponibles
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-40 rounded-2xl bg-white animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {specialties.map(s => {
              const Icon = iconMap[s.icon] || Stethoscope;
              return (
                <Link key={s.id} to={`/especialidades/${s.slug}`}>
                  <Card className="border-[var(--color-border)] hover:shadow-lg transition-all hover:-translate-y-1 h-full">
                    <CardContent className="p-6 text-center">
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                        <Icon className="h-7 w-7" />
                      </div>
                      <h3 className="font-heading font-semibold text-sm">{s.name}</h3>
                      <p className="text-xs text-[var(--color-text-muted)] mt-1">{s.description}</p>
                      <Badge variant="outline" className="mt-3 text-[10px]">{s.doctorCount} médicos</Badge>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
