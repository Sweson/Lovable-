import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2, Printer, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Session, Workshop } from '@/lib/types';
import AppHeader from '@/components/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

function Markdown({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-2" />;
        if (trimmed.startsWith('### '))
          return (
            <h3 key={i} className="text-base font-semibold">
              {trimmed.slice(4)}
            </h3>
          );
        if (trimmed.startsWith('## '))
          return (
            <h2 key={i} className="text-lg font-bold">
              {trimmed.slice(3)}
            </h2>
          );
        if (trimmed.startsWith('# '))
          return (
            <h1 key={i} className="text-xl font-bold">
              {trimmed.slice(2)}
            </h1>
          );
        if (trimmed.startsWith('- ') || trimmed.startsWith('* '))
          return (
            <li key={i} className="ml-5 list-disc text-sm">
              {trimmed.slice(2)}
            </li>
          );
        return (
          <p key={i} className="text-sm text-muted-foreground">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export default function Summary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: ws }, { data: sessions }] = await Promise.all([
        supabase.from('workshops').select('*').eq('id', id).single(),
        supabase
          .from('sessions')
          .select('*')
          .eq('workshop_id', id)
          .eq('status', 'ended')
          .order('ended_at', { ascending: false })
          .limit(1),
      ]);
      setWorkshop((ws as Workshop) ?? null);
      setSession((sessions as Session[])?.[0] ?? null);
      setLoading(false);
    })();
  }, [id]);

  async function generate() {
    if (!session) return;
    setGenerating(true);
    const { data, error } = await supabase.functions.invoke('summarize-session', {
      body: { session_id: session.id },
    });
    setGenerating(false);
    if (error) {
      toast.error('Kunde inte generera sammanfattning');
      return;
    }
    setSession({ ...session, summary: (data?.summary as string) ?? session.summary });
    toast.success('Sammanfattning klar');
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <div className="no-print">
        <AppHeader />
      </div>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Sammanfattning — {workshop?.title}
          </h1>
          <div className="no-print flex gap-2">
            <Button variant="outline" onClick={() => navigate(`/app/w/${id}/edit`)}>
              Till editorn
            </Button>
            {session?.summary && (
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Exportera
              </Button>
            )}
          </div>
        </div>

        {!session ? (
          <Card>
            <CardContent className="py-16 text-center text-sm text-muted-foreground">
              Ingen avslutad session att sammanfatta ännu.
            </CardContent>
          </Card>
        ) : session.summary ? (
          <Card>
            <CardContent className="pt-6">
              <Markdown text={session.summary} />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <p className="text-sm text-muted-foreground">
                Sessionen är avslutad. Generera en AI-sammanfattning av deltagarnas svar.
              </p>
              <Button onClick={generate} disabled={generating}>
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generera sammanfattning
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
