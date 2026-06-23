import { Link } from 'react-router-dom';
import { FileText, Calendar, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApi } from '@/lib/hooks';
import { api } from '@/lib/api';
import type { ContentPost } from '@/data/types';
import { articles as fallbackArticles } from '@/data/mock-doctors';
import { formatDate } from '@/lib/utils';

export default function ArticlesPage() {
  const { data: apiArticles, loading } = useApi<ContentPost[]>(() => api.getArticles(), []);
  const articles = apiArticles && apiArticles.length > 0 ? apiArticles : fallbackArticles.filter(a => a.status === 'published');

  return (
    <div className="min-h-screen pt-20 pb-16 bg-[var(--color-background)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-0">Blog</Badge>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold">Artículos de salud</h1>
          <p className="mt-3 text-[var(--color-text-secondary)] max-w-xl mx-auto">
            Consejos y guías escritos por nuestros médicos verificados
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-white animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => (
              <Link key={article.id} to={`/articulos/${article.slug}`}>
                <Card className="border-[var(--color-border)] hover:shadow-lg transition-all hover:-translate-y-1 h-full">
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 mb-4">
                      <FileText className="h-6 w-6 text-[var(--color-primary)]" />
                    </div>
                    <h3 className="font-heading font-semibold mb-2">{article.title}</h3>
                    <p className="text-sm text-[var(--color-text-secondary)] line-clamp-3 mb-4">{article.excerpt}</p>
                    <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)]">
                      <span className="flex items-center gap-1"><User className="h-3 w-3" />{article.doctorName}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(article.publishedAt || article.createdAt)}</span>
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
