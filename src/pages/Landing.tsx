import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <span className="text-lg font-semibold tracking-tight">FacilitatorOS</span>
        <Link to="/login">
          <Button variant="ghost" size="sm">
            Logga in
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          Från intention till körbar workshop på 10 minuter
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Designa och kör workshops som engagerar
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Beskriv ditt syfte. Få en genomtänkt plan. Iterera. Kör live med QR-kod och se
          deltagarnas svar i realtid — utan att deltagarna behöver logga in.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link to="/login">
            <Button size="lg">
              Skapa workshop
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-20 grid gap-8 text-left sm:grid-cols-3">
          <Feature
            icon={<Sparkles className="h-5 w-5" />}
            title="AI-designad plan"
            body="En facilitator-agent föreslår övningar ur ett beprövat mönsterbibliotek."
          />
          <Feature
            icon={<Users className="h-5 w-5" />}
            title="Login-fri deltagarvy"
            body="Deltagarna scannar en QR-kod och är med direkt. Inga konton, ingen friktion."
          />
          <Feature
            icon={<Zap className="h-5 w-5" />}
            title="Svar i realtid"
            body="Poll, ordmoln, fritext och rangordning — aggregerat live i presentervyn."
          />
        </div>
      </main>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
