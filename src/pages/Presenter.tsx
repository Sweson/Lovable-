import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Loader2, Square, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ResponseRow, Session, Slide, Workshop } from '@/lib/types';
import { SLIDE_KIND_LABELS } from '@/lib/types';
import { Button } from '@/components/ui/button';
import LiveResults from '@/components/modules/LiveResults';

export default function Presenter() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [responses, setResponses] = useState<ResponseRow[]>([]);
  const [participantCount, setParticipantCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: ws }, { data: slideRows }, { data: sessionRows }] =
        await Promise.all([
          supabase.from('workshops').select('*').eq('id', id).single(),
          supabase
            .from('slides')
            .select('*')
            .eq('workshop_id', id)
            .order('position', { ascending: true }),
          supabase
            .from('sessions')
            .select('*')
            .eq('workshop_id', id)
            .eq('status', 'live')
            .order('started_at', { ascending: false })
            .limit(1),
        ]);
      setWorkshop((ws as Workshop) ?? null);
      setSlides((slideRows as Slide[]) ?? []);
      const live = (sessionRows as Session[])?.[0] ?? null;
      setSession(live);
      if (live) {
        const [{ data: resp }, { count }] = await Promise.all([
          supabase.from('responses').select('*').eq('session_id', live.id),
          supabase
            .from('participants')
            .select('id', { count: 'exact', head: true })
            .eq('session_id', live.id),
        ]);
        setResponses((resp as ResponseRow[]) ?? []);
        setParticipantCount(count ?? 0);
      }
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel(`presenter:${session.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'responses',
          filter: `session_id=eq.${session.id}`,
        },
        (payload) => {
          setResponses((prev) => [...prev, payload.new as ResponseRow]);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'participants',
          filter: `session_id=eq.${session.id}`,
        },
        () => setParticipantCount((c) => c + 1),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  const currentIndex = slides.findIndex((s) => s.id === session?.current_slide_id);
  const currentSlide = currentIndex >= 0 ? slides[currentIndex] : slides[0] ?? null;

  const goTo = useCallback(
    async (index: number) => {
      if (!session || index < 0 || index >= slides.length) return;
      const slideId = slides[index].id;
      setSession({ ...session, current_slide_id: slideId });
      const { error } = await supabase
        .from('sessions')
        .update({ current_slide_id: slideId })
        .eq('id', session.id);
      if (error) toast.error('Kunde inte byta slide');
    },
    [session, slides],
  );

  async function endSession() {
    if (!session) return;
    const { error } = await supabase
      .from('sessions')
      .update({ status: 'ended', ended_at: new Date().toISOString() })
      .eq('id', session.id);
    if (error) {
      toast.error('Kunde inte avsluta session');
      return;
    }
    navigate(`/app/w/${id}/summary`);
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted-foreground">
          Ingen aktiv session för den här workshopen.
        </p>
        <Button onClick={() => navigate(`/app/w/${id}/edit`)}>
          Tillbaka till editorn
        </Button>
      </div>
    );
  }

  const joinUrl = `${window.location.origin}/j/${session.code}`;
  const slideResponses = responses.filter((r) => r.slide_id === currentSlide?.id);

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-4">
          <span className="font-semibold tracking-tight">{workshop?.title}</span>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {participantCount}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Sessionskod</p>
            <p className="font-mono text-lg font-bold tracking-widest">
              {session.code}
            </p>
          </div>
          <Button variant="destructive" size="sm" onClick={endSession}>
            <Square className="h-4 w-4" />
            Avsluta
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex flex-1 flex-col items-center justify-center overflow-auto p-10">
          {currentSlide ? (
            <div className="w-full max-w-4xl space-y-8 text-center">
              <span className="text-sm uppercase tracking-wide text-muted-foreground">
                {SLIDE_KIND_LABELS[currentSlide.kind]}
              </span>
              <h1 className="text-4xl font-bold tracking-tight">
                {currentSlide.title}
              </h1>
              {currentSlide.body && (
                <p className="text-xl text-muted-foreground">{currentSlide.body}</p>
              )}
              <div className="pt-4 text-left">
                <LiveResults slide={currentSlide} responses={slideResponses} />
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground">Inga slides i den här workshopen.</p>
          )}
        </main>

        <aside className="flex w-64 shrink-0 flex-col items-center gap-4 border-l p-6">
          <p className="text-sm text-muted-foreground">Scanna för att delta</p>
          <div className="rounded-lg border bg-white p-3">
            <QRCodeSVG value={joinUrl} size={160} />
          </div>
          <p className="break-all text-center text-xs text-muted-foreground">
            {joinUrl}
          </p>
        </aside>
      </div>

      <footer className="flex items-center justify-between border-t px-6 py-3">
        <Button
          variant="outline"
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex <= 0}
        >
          <ChevronLeft className="h-4 w-4" />
          Föregående
        </Button>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} / {slides.length}
        </span>
        <Button
          onClick={() => goTo(currentIndex + 1)}
          disabled={currentIndex >= slides.length - 1}
        >
          Nästa
          <ChevronRight className="h-4 w-4" />
        </Button>
      </footer>
    </div>
  );
}
