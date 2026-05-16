import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Clock, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import type { Workshop, WorkshopContext, WorkshopPlan } from '@/lib/types';
import { SLIDE_KIND_LABELS } from '@/lib/types';
import AppHeader from '@/components/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const CONTEXTS: { value: WorkshopContext; label: string }[] = [
  { value: 'physical', label: 'Fysisk' },
  { value: 'digital', label: 'Digital' },
  { value: 'hybrid', label: 'Hybrid' },
];

export default function NewWorkshop() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const workshopId = params.get('w');

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [title, setTitle] = useState('');
  const [purpose, setPurpose] = useState('');
  const [participants, setParticipants] = useState('');
  const [duration, setDuration] = useState('');
  const [context, setContext] = useState<WorkshopContext>('physical');

  const [creating, setCreating] = useState(false);
  const [designing, setDesigning] = useState(false);
  const [building, setBuilding] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [iterateOpen, setIterateOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!workshopId) return;
    supabase
      .from('workshops')
      .select('*')
      .eq('id', workshopId)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          toast.error('Kunde inte hämta workshop');
          return;
        }
        setWorkshop(data as Workshop);
      });
  }, [workshopId]);

  async function runDesigner(id: string, userFeedback?: string) {
    setDesigning(true);
    const { data, error } = await supabase.functions.invoke('design-workshop', {
      body: { workshop_id: id, user_feedback: userFeedback },
    });
    setDesigning(false);
    if (error) {
      toast.error('Designern misslyckades. Kontrollera att edge-funktionen är driftsatt.');
      return;
    }
    const plan = data?.plan as WorkshopPlan | undefined;
    setQuestions((data?.clarifying_questions as string[]) ?? []);
    setWorkshop((prev) => (prev ? { ...prev, plan: plan ?? prev.plan } : prev));
    toast.success('Plan uppdaterad');
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setCreating(true);
    const { data, error } = await supabase
      .from('workshops')
      .insert({
        owner_id: user.id,
        title: title.trim(),
        purpose: purpose.trim() || null,
        participants_count: participants ? Number(participants) : null,
        duration_min: duration ? Number(duration) : null,
        context,
      })
      .select()
      .single();
    setCreating(false);
    if (error || !data) {
      toast.error('Kunde inte skapa workshop');
      return;
    }
    const created = data as Workshop;
    setWorkshop(created);
    setParams({ w: created.id });
    runDesigner(created.id);
  }

  async function handleIterate() {
    if (!workshop) return;
    setIterateOpen(false);
    await runDesigner(workshop.id, feedback.trim());
    setFeedback('');
  }

  async function handleBuild() {
    if (!workshop) return;
    setBuilding(true);
    const { error } = await supabase.functions.invoke('build-slides', {
      body: { workshop_id: workshop.id },
    });
    setBuilding(false);
    if (error) {
      toast.error('Kunde inte generera presentation');
      return;
    }
    toast.success('Presentation skapad');
    navigate(`/app/w/${workshop.id}/edit`);
  }

  const plan = workshop?.plan;

  return (
    <div className="min-h-screen bg-muted/40">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        {!workshop ? (
          <Card>
            <CardHeader>
              <CardTitle>Ny workshop</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titel</Label>
                  <Input
                    id="title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Strategidag Q3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purpose">Syfte</Label>
                  <Textarea
                    id="purpose"
                    rows={4}
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="Beskriv vad workshopen ska åstadkomma och för vem…"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="participants">Antal deltagare</Label>
                    <Input
                      id="participants"
                      type="number"
                      min={1}
                      value={participants}
                      onChange={(e) => setParticipants(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Längd (min)</Label>
                    <Input
                      id="duration"
                      type="number"
                      min={1}
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="context">Kontext</Label>
                    <select
                      id="context"
                      value={context}
                      onChange={(e) => setContext(e.target.value as WorkshopContext)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {CONTEXTS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button type="submit" disabled={creating} className="w-full">
                  {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                  <Sparkles className="h-4 w-4" />
                  Skapa och designa plan
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{workshop.title}</h1>
              <p className="text-sm text-muted-foreground">{workshop.purpose}</p>
            </div>

            {designing ? (
              <Card>
                <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">
                    Designern arbetar på din workshopplan…
                  </p>
                </CardContent>
              </Card>
            ) : plan ? (
              <>
                {plan.rationale && (
                  <Card>
                    <CardContent className="pt-6 text-sm text-muted-foreground">
                      {plan.rationale}
                    </CardContent>
                  </Card>
                )}

                {questions.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Klargörande frågor</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        {questions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-3">
                  {plan.moments.map((m, i) => (
                    <Card key={i}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">
                              {i + 1}. {m.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {m.facilitator_note}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <Badge variant="secondary">
                              {SLIDE_KIND_LABELS[m.module_kind] ?? m.module_kind}
                            </Badge>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {m.duration_min} min
                            </span>
                          </div>
                        </div>
                        {m.participant_prompt && (
                          <p className="mt-3 rounded-md bg-muted/50 p-2 text-sm">
                            “{m.participant_prompt}”
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setIterateOpen(true)}>
                    <Wand2 className="h-4 w-4" />
                    Iterera planen
                  </Button>
                  <Button onClick={handleBuild} disabled={building} className="flex-1">
                    {building && <Loader2 className="h-4 w-4 animate-spin" />}
                    Generera presentation
                  </Button>
                </div>
              </>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                  <p className="text-sm text-muted-foreground">
                    Ingen plan ännu.
                  </p>
                  <Button onClick={() => runDesigner(workshop.id)}>
                    <Sparkles className="h-4 w-4" />
                    Designa plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>

      <Dialog open={iterateOpen} onOpenChange={setIterateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Iterera planen</DialogTitle>
            <DialogDescription>
              Beskriv vad du vill ändra. Designern uppdaterar planen utifrån din feedback.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="T.ex. Korta ner check-in och lägg till ett beslutsmoment på slutet."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIterateOpen(false)}>
              Avbryt
            </Button>
            <Button onClick={handleIterate} disabled={!feedback.trim()}>
              Uppdatera plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
