import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import {
  GripVertical,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { generateCode } from '@/lib/sessionCode';
import {
  SLIDE_KINDS,
  SLIDE_KIND_LABELS,
  type Slide,
  type SlideKind,
  type Workshop,
} from '@/lib/types';
import AppHeader from '@/components/AppHeader';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

function SortableSlide({
  slide,
  active,
  onSelect,
}: {
  slide: Slide;
  active: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: slide.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-md border p-2 text-sm ${
        active ? 'border-primary bg-primary/5' : 'bg-background'
      } ${isDragging ? 'opacity-60 shadow-lg' : ''}`}
    >
      <button
        className="cursor-grab text-muted-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button className="min-w-0 flex-1 text-left" onClick={onSelect}>
        <p className="truncate font-medium">{slide.title || 'Namnlös slide'}</p>
        <span className="text-xs text-muted-foreground">
          {SLIDE_KIND_LABELS[slide.kind]}
        </span>
      </button>
    </div>
  );
}

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [starting, setStarting] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sensors = useSensors(useSensor(PointerSensor));
  const selected = slides.find((s) => s.id === selectedId) ?? null;

  const loadSlides = useCallback(async (workshopId: string) => {
    const { data } = await supabase
      .from('slides')
      .select('*')
      .eq('workshop_id', workshopId)
      .order('position', { ascending: true });
    const rows = (data as Slide[]) ?? [];
    setSlides(rows);
    setSelectedId((prev) => prev ?? rows[0]?.id ?? null);
  }, []);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data, error } = await supabase
        .from('workshops')
        .select('*')
        .eq('id', id)
        .single();
      if (error || !data) {
        toast.error('Kunde inte hämta workshop');
        setLoading(false);
        return;
      }
      setWorkshop(data as Workshop);
      await loadSlides(id);
      setLoading(false);
    })();
  }, [id, loadSlides]);

  function scheduleSave(slideId: string, patch: Partial<Slide>) {
    setSlides((prev) =>
      prev.map((s) => (s.id === slideId ? { ...s, ...patch } : s)),
    );
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      const { error } = await supabase.from('slides').update(patch).eq('id', slideId);
      setSaving(false);
      if (error) toast.error('Autospar misslyckades');
    }, 1000);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = slides.findIndex((s) => s.id === active.id);
    const newIndex = slides.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(slides, oldIndex, newIndex).map((s, i) => ({
      ...s,
      position: i,
    }));
    setSlides(reordered);
    await Promise.all(
      reordered.map((s) =>
        supabase.from('slides').update({ position: s.position }).eq('id', s.id),
      ),
    );
  }

  async function addSlide() {
    if (!id) return;
    const position = slides.length;
    const { data, error } = await supabase
      .from('slides')
      .insert({ workshop_id: id, position, kind: 'content', title: 'Ny slide' })
      .select()
      .single();
    if (error || !data) {
      toast.error('Kunde inte skapa slide');
      return;
    }
    setSlides((prev) => [...prev, data as Slide]);
    setSelectedId((data as Slide).id);
  }

  async function deleteSlide(slideId: string) {
    const { error } = await supabase.from('slides').delete().eq('id', slideId);
    if (error) {
      toast.error('Kunde inte radera slide');
      return;
    }
    setSlides((prev) => {
      const next = prev.filter((s) => s.id !== slideId);
      if (selectedId === slideId) setSelectedId(next[0]?.id ?? null);
      return next;
    });
  }

  async function uploadFile(file: File, pathPrefix: string): Promise<string | null> {
    const ext = file.name.split('.').pop() ?? 'png';
    const path = `${pathPrefix}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('branding').upload(path, file);
    if (error) {
      toast.error('Uppladdning misslyckades');
      return null;
    }
    return supabase.storage.from('branding').getPublicUrl(path).data.publicUrl;
  }

  async function handleLogoUpload(file: File) {
    if (!workshop) return;
    const url = await uploadFile(file, `${workshop.id}/logo`);
    if (!url) return;
    const brand = { ...(workshop.brand ?? {}), logoUrl: url };
    await supabase.from('workshops').update({ brand }).eq('id', workshop.id);
    setWorkshop({ ...workshop, brand });
    toast.success('Logotyp uppladdad');
  }

  async function handleBackgroundUpload(file: File) {
    if (!selected) return;
    const url = await uploadFile(file, `${workshop?.id}/slide-${selected.id}`);
    if (!url) return;
    const config = { ...(selected.config ?? {}), background_url: url };
    scheduleSave(selected.id, { config });
    toast.success('Bakgrundsbild uppladdad');
  }

  async function startSession() {
    if (!id || slides.length === 0) {
      toast.error('Lägg till minst en slide först');
      return;
    }
    setStarting(true);
    let code = generateCode();
    for (let i = 0; i < 6; i++) {
      const { data } = await supabase
        .from('sessions')
        .select('id')
        .eq('code', code)
        .maybeSingle();
      if (!data) break;
      code = generateCode();
    }
    const { error } = await supabase.from('sessions').insert({
      workshop_id: id,
      code,
      current_slide_id: slides[0].id,
      status: 'live',
    });
    setStarting(false);
    if (error) {
      toast.error('Kunde inte starta session');
      return;
    }
    navigate(`/app/w/${id}/present`);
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
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">{workshop?.title}</h1>
            <p className="text-xs text-muted-foreground">
              {saving ? 'Sparar…' : 'Alla ändringar sparade'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label
              className={cn(
                buttonVariants({ variant: 'outline', size: 'sm' }),
                'cursor-pointer',
              )}
            >
              <ImageIcon className="h-4 w-4" />
              {workshop?.brand?.logoUrl ? 'Byt logotyp' : 'Ladda upp logotyp'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  e.target.files?.[0] && handleLogoUpload(e.target.files[0])
                }
              />
            </label>
            <Button onClick={startSession} disabled={starting}>
              {starting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Starta session
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[260px_1fr]">
          <aside className="space-y-2">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={slides.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {slides.map((s) => (
                  <SortableSlide
                    key={s.id}
                    slide={s}
                    active={s.id === selectedId}
                    onSelect={() => setSelectedId(s.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>
            <Button variant="outline" className="w-full" onClick={addSlide}>
              <Plus className="h-4 w-4" />
              Ny slide
            </Button>
          </aside>

          <section className="rounded-lg border bg-background p-6">
            {selected ? (
              <SlideEditor
                key={selected.id}
                slide={selected}
                onChange={(patch) => scheduleSave(selected.id, patch)}
                onDelete={() => deleteSlide(selected.id)}
                onUploadBackground={handleBackgroundUpload}
              />
            ) : (
              <div className="py-20 text-center text-sm text-muted-foreground">
                <p>Inga slides ännu.</p>
                <Link to={`/app/new?w=${id}`} className="text-primary hover:underline">
                  Designa en plan
                </Link>{' '}
                eller skapa en slide manuellt.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function SlideEditor({
  slide,
  onChange,
  onDelete,
  onUploadBackground,
}: {
  slide: Slide;
  onChange: (patch: Partial<Slide>) => void;
  onDelete: () => void;
  onUploadBackground: (file: File) => void;
}) {
  const optionsText = (slide.config?.options ?? []).join('\n');
  const needsOptions = slide.kind === 'poll' || slide.kind === 'ranking';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Badge variant="secondary">{SLIDE_KIND_LABELS[slide.kind]}</Badge>
        <Button variant="ghost" size="sm" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
          Radera
        </Button>
      </div>

      <div className="space-y-2">
        <Label>Modultyp</Label>
        <select
          value={slide.kind}
          onChange={(e) => onChange({ kind: e.target.value as SlideKind })}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          {SLIDE_KINDS.map((k) => (
            <option key={k} value={k}>
              {SLIDE_KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="slide-title">Titel</Label>
        <Input
          id="slide-title"
          value={slide.title ?? ''}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slide-body">
          {slide.kind === 'content' ? 'Innehåll' : 'Fråga / instruktion till deltagarna'}
        </Label>
        <Textarea
          id="slide-body"
          rows={4}
          value={slide.body ?? ''}
          onChange={(e) => onChange({ body: e.target.value })}
        />
      </div>

      {needsOptions && (
        <div className="space-y-2">
          <Label htmlFor="slide-options">Alternativ (ett per rad)</Label>
          <Textarea
            id="slide-options"
            rows={5}
            value={optionsText}
            onChange={(e) =>
              onChange({
                config: {
                  ...(slide.config ?? {}),
                  options: e.target.value
                    .split('\n')
                    .map((o) => o.trim())
                    .filter(Boolean),
                },
              })
            }
          />
          {slide.kind === 'poll' && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={slide.config?.allow_multiple ?? false}
                onChange={(e) =>
                  onChange({
                    config: { ...(slide.config ?? {}), allow_multiple: e.target.checked },
                  })
                }
              />
              Tillåt flera val
            </label>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label>Bakgrundsbild</Label>
        <div className="flex items-center gap-3">
          {slide.config?.background_url && (
            <img
              src={slide.config.background_url}
              alt=""
              className="h-12 w-20 rounded border object-cover"
            />
          )}
          <label
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'cursor-pointer',
            )}
          >
            <ImageIcon className="h-4 w-4" />
            Ladda upp
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onUploadBackground(e.target.files[0])}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
