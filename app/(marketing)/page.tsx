import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <span className="text-lg font-semibold tracking-tight">Motspel</span>
        <Link href="/logga-in">
          <Button variant="ghost" size="sm">
            Logga in
          </Button>
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Öva krisledning mot en levande omvärld
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Motspel är en AI-driven övningsplattform för krisledningsgrupper: roller med
          asymmetrisk information, en samlad lägesbild och ett motspel som svarar på era
          faktiska beslut — med automatisk utvärdering och efterlevnadsbevis efteråt.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Link href="/logga-in">
            <Button size="lg">Kom igång</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
