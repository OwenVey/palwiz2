import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import pals from '@/data/pals.json';

const WORK_LABELS = {
  cooling: 'Cooling',
  farming: 'Farming',
  gathering: 'Gathering',
  generatingElectricity: 'Generating Electricity',
  handiwork: 'Handiwork',
  kindling: 'Kindling',
  lumbering: 'Lumbering',
  medicineProduction: 'Medicine Production',
  mining: 'Mining',
  oilExtraction: 'Oil Extraction',
  planting: 'Planting',
  transporting: 'Transporting',
  watering: 'Watering',
} as const;

const WORK_SUITABILITY_KEYS = [
  'cooling',
  'farming',
  'gathering',
  'generatingElectricity',
  'handiwork',
  'kindling',
  'lumbering',
  'medicineProduction',
  'mining',
  'oilExtraction',
  'planting',
  'transporting',
  'watering',
] as const;

const STAT_KEYS = [
  'craftSpeed',
  'defense',
  'hp',
  'meleeAttack',
  'rideSprintSpeed',
  'runSpeed',
  'shotAttack',
  'slowWalkSpeed',
  'stamina',
  'support',
  'transportSpeed',
  'walkSpeed',
] as const;

type StatKey = (typeof STAT_KEYS)[number];

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

function formatDexNumber(index: number, suffix: string): string {
  return `#${index.toString().padStart(3, '0')}${suffix}`;
}

function formatElement(element: string): string {
  return `${element.slice(0, 1).toUpperCase()}${element.slice(1)}`;
}

function getStatMaximum(stat: StatKey): number {
  return Math.max(...pals.map((entry) => entry[stat]));
}

const STAT_MAXIMUMS = {
  craftSpeed: getStatMaximum('craftSpeed'),
  defense: getStatMaximum('defense'),
  hp: getStatMaximum('hp'),
  meleeAttack: getStatMaximum('meleeAttack'),
  rideSprintSpeed: getStatMaximum('rideSprintSpeed'),
  runSpeed: getStatMaximum('runSpeed'),
  shotAttack: getStatMaximum('shotAttack'),
  slowWalkSpeed: getStatMaximum('slowWalkSpeed'),
  stamina: getStatMaximum('stamina'),
  support: getStatMaximum('support'),
  transportSpeed: getStatMaximum('transportSpeed'),
  walkSpeed: getStatMaximum('walkSpeed'),
} as const;

function Stat({ label, max, value }: { label: string; max?: number; value: number | string }) {
  const percentage = typeof value === 'number' && max ? Math.min((value / max) * 100, 100) : null;

  return (
    <div className="rounded-lg border bg-background px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
        <dd className="font-mono text-sm font-semibold tabular-nums">{value}</dd>
      </div>
      {percentage !== null && (
        <progress
          className="mt-2 block h-1.5 w-full overflow-hidden rounded-full accent-primary"
          aria-label={`${label}: ${value} out of ${max}`}
          max={max}
          value={value}
        />
      )}
    </div>
  );
}

export const Route = createFileRoute('/pals/$palId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { palId } = Route.useParams();
  const pal = pals.find((entry) => entry.id === palId);

  if (!pal) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
        <nav className="flex items-center">
          <Link
            to="/pals"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted"
          >
            <ArrowLeft className="size-4" />
            Back to pals
          </Link>
        </nav>

        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <p className="text-lg font-semibold">This pal could not be found.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try going back to the collection and selecting another pal.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const elements = [pal.elementType1, pal.elementType2].filter((element): element is string => Boolean(element));
  const activeWorkSuitabilities = WORK_SUITABILITY_KEYS.filter(
    (suitability) => pal.workSuitabilities[suitability] > 0
  ).toSorted(
    (leftSuitability, rightSuitability) =>
      pal.workSuitabilities[rightSuitability] - pal.workSuitabilities[leftSuitability]
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6">
      <nav className="flex items-center">
        <Link
          to="/pals"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted"
        >
          <ArrowLeft className="size-4" />
          Back to pals
        </Link>
      </nav>

      <section className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(15rem,0.7fr)_1fr] lg:items-center lg:gap-10">
          <div className="flex flex-col items-center justify-center rounded-xl border bg-background p-6">
            <img
              src={`/images/pals/${pal.id}.webp`}
              alt={pal.name}
              className="size-44 rounded-full border bg-card object-cover shadow-sm sm:size-52"
            />
            <p className="mt-4 font-mono text-sm text-muted-foreground">{pal.internalName}</p>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono font-normal">
                {formatDexNumber(pal.zukanIndex, pal.zukanIndexSuffix)}
              </Badge>
              <Badge variant="secondary">{pal.size}</Badge>
              {pal.isBoss && <Badge>Boss</Badge>}
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{pal.name}</h1>
            <div className="mt-4 flex flex-wrap gap-2" aria-label={`${pal.name} elements`}>
              {elements.map((element) => (
                <Badge key={element} variant="outline" className="h-7 gap-1.5 px-2.5">
                  <img src={`/images/elements/${element}.png`} alt="" className="size-5" />
                  {formatElement(element)}
                </Badge>
              ))}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Rarity" value={pal.rarity} />
              <Stat label="Food" value={pal.foodAmount} />
              <Stat label="Stamina" value={pal.stamina} />
              <Stat label="Full Stomach" value={pal.maxFullStomach} />
            </dl>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-2">
              <Stat label="HP" max={STAT_MAXIMUMS.hp} value={pal.hp} />
              <Stat label="Melee attack" max={STAT_MAXIMUMS.meleeAttack} value={pal.meleeAttack} />
              <Stat label="Shot attack" max={STAT_MAXIMUMS.shotAttack} value={pal.shotAttack} />
              <Stat label="Defense" max={STAT_MAXIMUMS.defense} value={pal.defense} />
              <Stat label="Support" max={STAT_MAXIMUMS.support} value={pal.support} />
              <Stat label="Craft speed" max={STAT_MAXIMUMS.craftSpeed} value={pal.craftSpeed} />
              <Stat label="Stamina" max={STAT_MAXIMUMS.stamina} value={pal.stamina} />
              <Stat label="Walk speed" max={STAT_MAXIMUMS.walkSpeed} value={pal.walkSpeed} />
              <Stat label="Run speed" max={STAT_MAXIMUMS.runSpeed} value={pal.runSpeed} />
              <Stat label="Ride sprint" max={STAT_MAXIMUMS.rideSprintSpeed} value={pal.rideSprintSpeed} />
              <Stat label="Transport speed" max={STAT_MAXIMUMS.transportSpeed} value={pal.transportSpeed} />
              <Stat label="Slow walk" max={STAT_MAXIMUMS.slowWalkSpeed} value={pal.slowWalkSpeed} />
            </dl>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Work suitability</CardTitle>
            </CardHeader>
            <CardContent>
              {activeWorkSuitabilities.length > 0 ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {activeWorkSuitabilities.map((suitability) => (
                    <li
                      key={suitability}
                      className="flex items-center justify-between rounded-lg border bg-background p-3"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <img src={`/images/work/${suitability}.png`} alt="" className="size-6" />
                        {WORK_LABELS[suitability]}
                      </span>
                      <Badge variant="secondary" className="font-mono tabular-nums">
                        Lv. {pal.workSuitabilities[suitability]}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No work suitabilities are available for this Pal.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pal details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Stat label="Capture rate" value={pal.captureRateCorrect} />
                <Stat label="Male chance" value={`${pal.maleProbability}%`} />
                <Stat label="Price" value={formatNumber(pal.price)} />
                <Stat label="Breeding rank" value={formatNumber(pal.combiRank)} />
                <Stat label="Paldeck no." value={formatDexNumber(pal.zukanIndex, pal.zukanIndexSuffix)} />
                <Stat label="Internal name" value={pal.internalName} />
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
