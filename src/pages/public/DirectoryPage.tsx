import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Shield, Filter, SlidersHorizontal, Grid3X3, List, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { doctors as fallbackDoctors, specialties as fallbackSpecialties } from '@/data/mock-doctors';
import { useApi } from '@/lib/hooks';
import { api } from '@/lib/api';
import type { Specialty, Doctor } from '@/data/types';
import { formatCurrency, getInitials } from '@/lib/utils';

export default function DirectoryPage() {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [city, setCity] = useState('all');
  const [modality, setModality] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: apiDoctors, loading: doctorsLoading } = useApi<Doctor[]>(() => api.getDoctors(), []);
  const { data: apiSpecialties } = useApi<Specialty[]>(() => api.getSpecialties(), []);
  const allDoctors = apiDoctors && apiDoctors.length > 0 ? apiDoctors : fallbackDoctors;
  const specialties = apiSpecialties && apiSpecialties.length > 0 ? apiSpecialties : fallbackSpecialties;

  const filtered = useMemo(() => {
    let result = [...allDoctors];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(d => 
        d.displayName.toLowerCase().includes(q) || 
        d.specialties.some(s => s.toLowerCase().includes(q)) ||
        d.professionalTitle.toLowerCase().includes(q)
      );
    }
    if (specialty !== 'all') result = result.filter(d => d.specialties.some(s => s.toLowerCase().includes(specialty.toLowerCase())));
    if (city !== 'all') result = result.filter(d => d.locations.some(l => l.city === city));
    if (modality === 'virtual') result = result.filter(d => d.acceptsVirtual);
    if (modality === 'in_person') result = result.filter(d => d.acceptsInPerson);
    if (verifiedOnly) result = result.filter(d => d.verificationStatus === 'verified');
    if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
    if (sortBy === 'price_low') result.sort((a, b) => a.defaultConsultationPrice - b.defaultConsultationPrice);
    if (sortBy === 'price_high') result.sort((a, b) => b.defaultConsultationPrice - a.defaultConsultationPrice);
    if (sortBy === 'experience') result.sort((a, b) => b.yearsExperience - a.yearsExperience);
    return result;
  }, [search, specialty, city, modality, verifiedOnly, sortBy]);

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Directorio médico</h1>
          <p className="mt-2 text-[var(--color-text-secondary)]">{filtered.length} médicos encontrados</p>
        </div>

        {/* Search + Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
              <Input placeholder="Buscar médico, especialidad..." className="pl-10 h-11 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select>
              <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl" value={specialty} onChange={e => setSpecialty((e.target as HTMLSelectElement).value)}><SelectValue placeholder="Especialidad" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las especialidades</SelectItem>
                {specialties.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-full sm:w-40 h-11 rounded-xl" value={modality} onChange={e => setModality((e.target as HTMLSelectElement).value)}><SelectValue placeholder="Modalidad" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="in_person">Presencial</SelectItem>
                <SelectItem value="virtual">Virtual</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger className="w-full sm:w-44 h-11 rounded-xl" value={sortBy} onChange={e => setSortBy((e.target as HTMLSelectElement).value)}><SelectValue placeholder="Ordenar" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Más relevantes</SelectItem>
                <SelectItem value="rating">Mejor valorados</SelectItem>
                <SelectItem value="price_low">Menor precio</SelectItem>
                <SelectItem value="price_high">Mayor precio</SelectItem>
                <SelectItem value="experience">Más experiencia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={verifiedOnly} onChange={e => setVerifiedOnly(e.target.checked)} className="rounded border-gray-300" />
              <span className="text-sm text-[var(--color-text-secondary)]">Solo verificados</span>
            </label>
            <div className="ml-auto flex items-center gap-1 bg-gray-100 rounded-xl p-0.5">
              <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}><Grid3X3 className="h-4 w-4" /></button>
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}><List className="h-4 w-4" /></button>
            </div>
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <Search className="h-12 w-12 text-[var(--color-text-muted)] mx-auto mb-4" />
            <h3 className="font-heading text-xl font-semibold mb-2">No se encontraron médicos</h3>
            <p className="text-[var(--color-text-secondary)]">Intentá con otros filtros de búsqueda</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {filtered.map(doc => (
              <Link key={doc.id} to={`/medicos/${doc.publicSlug}`} className="group">
                <Card className={`overflow-hidden border-[var(--color-border)] hover:shadow-lg transition-all hover:-translate-y-1 ${viewMode === 'list' ? 'flex' : ''}`}>
                  <div className={`${viewMode === 'list' ? 'w-2' : 'h-1.5'} bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-light)]`} />
                  <CardContent className={`p-5 ${viewMode === 'list' ? 'flex items-center gap-6 flex-1' : ''}`}>
                    <div className={`flex items-start gap-3 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)]/20 to-[var(--color-primary)]/5 text-[var(--color-primary)] font-bold text-lg shrink-0">
                        {getInitials(doc.displayName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-heading font-semibold text-sm truncate group-hover:text-[var(--color-primary)] transition-colors">{doc.displayName}</h3>
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{doc.professionalTitle}</p>
                        {doc.verificationStatus === 'verified' && (
                          <div className="flex items-center gap-1 mt-1.5">
                            <Shield className="h-3 w-3 text-[var(--color-primary)]" />
                            <span className="text-[10px] text-[var(--color-primary)] font-medium">Verificado MINSA</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className={`mt-4 ${viewMode === 'list' ? 'flex items-center gap-6' : ''}`}>
                      <div className="flex items-center gap-1">
                        {[1,2,3,4,5].map(i => (
                          <Star key={i} className={`h-3.5 w-3.5 ${i <= Math.round(doc.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`} />
                        ))}
                        <span className="text-xs text-[var(--color-text-muted)] ml-1">{doc.rating} ({doc.reviewCount})</span>
                      </div>
                      <div className={`flex items-center gap-3 mt-3 text-xs text-[var(--color-text-muted)] ${viewMode === 'list' ? 'mt-0' : ''}`}>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{doc.locations?.[0]?.city || "Managua"}</span>
                        <span>{doc.yearsExperience} años</span>
                        {doc.acceptsVirtual && <Badge variant="outline" className="text-[10px] px-1.5 py-0">Virtual</Badge>}
                      </div>
                    </div>
                    <div className={`mt-4 pt-4 border-t border-[var(--color-border)] flex items-center justify-between ${viewMode === 'list' ? 'mt-0 pt-0 border-0' : ''}`}>
                      <span className="font-heading text-lg font-bold text-[var(--color-primary)]">Desde {formatCurrency(doc.defaultConsultationPrice)}</span>
                      <Button size="sm" className="bg-[var(--color-primary)] text-white rounded-xl text-xs h-8">Ver perfil</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
