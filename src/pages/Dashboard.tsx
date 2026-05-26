import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Workshop } from '@/lib/types';
import AppHeader from '@/components/AppHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const STATUS_LABELS: Record<string, string> = {
  draft: 'Utkast',
  ready: 'Klar',
  archived: 'Arkiverad',
};

export default function Dashboard() {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('workshops')
      .select('*')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error('Kunde inte hämta workshops');
        else setWorkshops((data as Workshop[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-muted/40">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Mina workshops</h1>
          <Link to="/app/new">
            <Button>
              <Plus className="h-4 w-4" />
              Ny workshop
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : workshops.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <p className="text-muted-foreground">
                Du har inga workshops ännu. Skapa din första.
              </p>
              <Link to="/app/new">
                <Button>
                  <Plus className="h-4 w-4" />
                  Ny workshop
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workshops.map((w) => (
              <Link key={w.id} to={`/app/w/${w.id}/edit`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{w.title}</CardTitle>
                      <Badge variant="secondary">
                        {STATUS_LABELS[w.status] ?? w.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {w.purpose || 'Inget syfte angivet ännu.'}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      {w.duration_min ? `${w.duration_min} min` : '—'} ·{' '}
                      {w.participants_count ? `${w.participants_count} deltagare` : '—'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
