import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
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
import { GripVertical } from 'lucide-react';
import type { ResponsePayload, Slide } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface Props {
  slide: Slide;
  onSubmit: (payload: ResponsePayload) => void;
  submitting: boolean;
}

function SortableRow({ id }: { id: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex items-center gap-3 rounded-md border bg-background p-3 text-sm',
        isDragging && 'opacity-60 shadow-lg',
      )}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span>{id}</span>
    </div>
  );
}

export default function ParticipantInput({ slide, onSubmit, submitting }: Props) {
  const options = slide.config?.options ?? [];
  const allowMultiple = slide.config?.allow_multiple ?? false;

  const [choices, setChoices] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [order, setOrder] = useState<string[]>(options);

  const sensors = useSensors(useSensor(PointerSensor), useSensor(TouchSensor));

  function toggleChoice(option: string) {
    if (allowMultiple) {
      setChoices((prev) =>
        prev.includes(option) ? prev.filter((c) => c !== option) : [...prev, option],
      );
    } else {
      setChoices([option]);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setOrder((prev) =>
        arrayMove(prev, prev.indexOf(String(active.id)), prev.indexOf(String(over.id))),
      );
    }
  }

  if (slide.kind === 'content') {
    return (
      <p className="text-center text-muted-foreground">
        Lyssna och följ med — facilitatorn styr nästa moment.
      </p>
    );
  }

  if (slide.kind === 'poll') {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => toggleChoice(option)}
              className={cn(
                'flex w-full items-center gap-3 rounded-md border p-3 text-left text-sm transition-colors',
                choices.includes(option)
                  ? 'border-primary bg-primary/5'
                  : 'hover:bg-accent',
              )}
            >
              <span
                className={cn(
                  'h-4 w-4 shrink-0 border',
                  allowMultiple ? 'rounded-sm' : 'rounded-full',
                  choices.includes(option) && 'bg-primary',
                )}
              />
              {option}
            </button>
          ))}
        </div>
        <Button
          className="w-full"
          disabled={submitting || choices.length === 0}
          onClick={() => onSubmit({ type: 'poll', choice: choices })}
        >
          Skicka svar
        </Button>
      </div>
    );
  }

  if (slide.kind === 'wordcloud') {
    return (
      <div className="space-y-4">
        <Input
          value={text}
          maxLength={30}
          placeholder="Ett ord…"
          onChange={(e) => setText(e.target.value)}
        />
        <p className="text-right text-xs text-muted-foreground">{text.length}/30</p>
        <Button
          className="w-full"
          disabled={submitting || text.trim().length === 0}
          onClick={() => onSubmit({ type: 'wordcloud', text: text.trim() })}
        >
          Skicka
        </Button>
      </div>
    );
  }

  if (slide.kind === 'opentext') {
    return (
      <div className="space-y-4">
        <Textarea
          value={text}
          rows={5}
          placeholder="Skriv din reflektion…"
          onChange={(e) => setText(e.target.value)}
        />
        <Button
          className="w-full"
          disabled={submitting || text.trim().length === 0}
          onClick={() => onSubmit({ type: 'opentext', text: text.trim() })}
        >
          Skicka
        </Button>
      </div>
    );
  }

  // ranking
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Dra för att rangordna — viktigast överst.</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {order.map((id) => (
              <SortableRow key={id} id={id} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <Button
        className="w-full"
        disabled={submitting || order.length === 0}
        onClick={() => onSubmit({ type: 'ranking', order })}
      >
        Skicka rangordning
      </Button>
    </div>
  );
}
