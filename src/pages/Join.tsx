import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Session } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type Status = 'joining' | 'error';

export default function Join() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>('joining');
  const [message, setMessage] = useState('');
  const [manualCode, setManualCode] = useState('');

  const join = useCallback(
    async (rawCode: string) => {
      setStatus('joining');
      const sessionCode = rawCode.trim().toUpperCase();

      const { data: sessionRow } = await supabase
        .from('sessions')
        .select('*')
        .eq('code', sessionCode)
        .eq('status', 'live')
        .maybeSingle();

      const session = sessionRow as Session | null;
      if (!session) {
        setMessage('Ingen aktiv session med den koden. Kontrollera och försök igen.');
        setStatus('error');
        return;
      }

      const { data: existing } = await supabase.auth.getSession();
      let userId = existing.session?.user.id ?? null;
      if (!userId) {
        const { data: anon, error } = await supabase.auth.signInAnonymously();
        if (error || !anon.user) {
          setMessage('Kunde inte ansluta. Aktivera anonym inloggning i Supabase.');
          setStatus('error');
          return;
        }
        userId = anon.user.id;
      }

      const { data: prior } = await supabase
        .from('participants')
        .select('id')
        .eq('session_id', session.id)
        .eq('anon_user_id', userId)
        .maybeSingle();

      if (!prior) {
        const { error } = await supabase
          .from('participants')
          .insert({ session_id: session.id, anon_user_id: userId });
        if (error) {
          setMessage('Kunde inte registrera dig i sessionen.');
          setStatus('error');
          return;
        }
      }

      navigate(`/p/${session.id}`, { replace: true });
    },
    [navigate],
  );

  useEffect(() => {
    if (code) join(code);
    else setStatus('error');
  }, [code, join]);

  if (status === 'joining') {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Ansluter till sessionen…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Gå med i en workshop</CardTitle>
          <CardDescription>{message || 'Ange din sessionskod.'}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (manualCode.trim()) join(manualCode);
            }}
            className="space-y-3"
          >
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              placeholder="ABCD23"
              maxLength={6}
              className="text-center font-mono text-lg tracking-widest"
              autoFocus
            />
            <Button type="submit" className="w-full" disabled={!manualCode.trim()}>
              Anslut
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
