import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ResponsePayload, Session, Slide } from '@/lib/types';
import ParticipantInput from '@/components/modules/ParticipantInput';

export default function Participant() {
  const { sessionId } = useParams<{ sessionId: string }>();

  const [session, setSession] = useState<Session | null>(null);
  const [slide, setSlide] = useState<Slide | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadSlide = useCallback(async (slideId: string | null) => {
    if (!slideId) {
      setSlide(null);
      return;
    }
    const { data } = await supabase
      .from('slides')
      .select('*')
      .eq('id', slideId)
      .maybeSingle();
    setSlide((data as Slide) ?? null);
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      const { data: sessionRow } = await supabase
        .from('sessions')
        .select('*')
        .eq('id', sessionId)
        .maybeSingle();
      const s = sessionRow as Session | null;
      setSession(s);

      const { data: auth } = await supabase.auth.getSession();
      const uid = auth.session?.user.id;
      if (uid) {
        const { data: p } = await supabase
          .from('participants')
          .select('id')
          .eq('session_id', sessionId)
          .eq('anon_user_id', uid)
          .maybeSingle();
        setParticipantId((p as { id: string } | null)?.id ?? null);
      }

      if (s) await loadSlide(s.current_slide_id);
      setLoading(false);
    })();
  }, [sessionId, loadSlide]);

  useEffect(() => {
    if (!sessionId) return;
    const channel = supabase
      .channel(`participant:${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sessions',
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          const next = payload.new as Session;
          setSession(next);
          loadSlide(next.current_slide_id);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId, loadSlide]);

  async function handleSubmit(payload: ResponsePayload) {
    if (!session || !slide || !participantId) return;
    setSubmitting(true);
    const { error } = await supabase.from('responses').insert({
      session_id: session.id,
      slide_id: slide.id,
      participant_id: participantId,
      payload,
    });
    setSubmitting(false);
    if (error) {
      toast.error('Kunde inte skicka svaret');
      return;
    }
    setAnswered((prev) => new Set(prev).add(slide.id));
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
      <Centered>
        <p className="text-muted-foreground">Sessionen kunde inte hittas.</p>
      </Centered>
    );
  }

  if (session.status === 'ended') {
    return (
      <Centered>
        <CheckCircle2 className="h-10 w-10 text-primary" />
        <p className="font-medium">Tack — workshopen är avslutad.</p>
      </Centered>
    );
  }

  if (!slide) {
    return (
      <Centered>
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Väntar på facilitatorn…</p>
      </Centered>
    );
  }

  const isAnswered = answered.has(slide.id);

  return (
    <div className="min-h-screen bg-muted/40 px-4 py-8">
      <div className="mx-auto max-w-md space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-bold tracking-tight">{slide.title}</h1>
          {slide.body && <p className="text-sm text-muted-foreground">{slide.body}</p>}
        </div>

        <div className="rounded-lg border bg-background p-6">
          {isAnswered ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <CheckCircle2 className="h-10 w-10 text-primary" />
              <p className="font-medium">Tack — väntar på nästa moment.</p>
            </div>
          ) : !participantId ? (
            <p className="text-center text-sm text-muted-foreground">
              Du är inte registrerad i sessionen. Gå med via QR-koden igen.
            </p>
          ) : (
            <ParticipantInput
              slide={slide}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      {children}
    </div>
  );
}
