import { PetitGpsActionButton } from '../components/ui/petitgps-action-button';
import { PetitGpsInstructionCard } from '../components/ui/petitgps-instruction-card';
import { PetitGpsProgressBar } from '../components/ui/petitgps-progress-bar';
import { PetitGpsStatusPill } from '../components/ui/petitgps-status-pill';
import { PetitGpsTelemetryRow } from '../components/ui/petitgps-telemetry-row';
import { Guidelines } from './parts';

const CORE_SWATCHES = [
  { name: 'Primary', className: 'bg-primary' },
  { name: 'Secondary', className: 'bg-secondary' },
  { name: 'Accent', className: 'bg-accent' },
] as const;

const SUPPORTING_SWATCHES = [
  { name: 'Background', className: 'border bg-background' },
  { name: 'Foreground', className: 'bg-foreground' },
  { name: 'Muted', className: 'bg-muted' },
  { name: 'Destructive', className: 'bg-destructive' },
  { name: 'Border', className: 'bg-border' },
] as const;

const TYPE_SCALE = [
  { label: 'Display', className: 'text-4xl font-bold' },
  { label: 'Heading', className: 'text-2xl font-semibold' },
  { label: 'Body', className: 'text-base' },
  { label: 'Label', className: 'text-sm font-medium' },
  { label: 'Caption', className: 'text-sm text-muted-foreground' },
] as const;

const SPACING_SCALE = [
  { label: '4', className: 'w-4' },
  { label: '8', className: 'w-8' },
  { label: '12', className: 'w-12' },
  { label: '16', className: 'w-16' },
  { label: '24', className: 'w-24' },
] as const;

function Swatch({
  name,
  className,
}: {
  name: string;
  className: string;
}) {
  return (
    <div className="space-y-2">
      <div className={`h-16 rounded-lg ${className}`} />
      <p className="text-sm font-medium">{name}</p>
    </div>
  );
}

export function OverviewPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5 text-card-foreground">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="Símbolo PetitGPS em turquesa"
          className="size-16 rounded-2xl"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">Navegação de leitura rápida</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Fundo escuro, painéis negros e azul-turquesa para ações e estados ativos.
            O tema claro é uma derivação inspirada no modo diurno da ESP32.
          </p>
        </div>
        <PetitGpsStatusPill label="ROTA ATIVA" />
      </section>

      <section className="rounded-2xl border bg-card p-5 text-card-foreground">
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Paleta principal
        </h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {CORE_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 text-card-foreground">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Tipografia Inter
          </h2>
          <div className="mt-4 space-y-3">
            {TYPE_SCALE.map((entry) => (
              <p key={entry.label} className={entry.className}>
                {entry.label}
              </p>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5 text-card-foreground">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Ação e estado
          </h2>
          <div className="mt-4 space-y-4">
            <PetitGpsActionButton />
            <div className="flex flex-wrap gap-2">
              <PetitGpsStatusPill label="CONECTADO" />
              <PetitGpsStatusPill label="AGUARDANDO" state="idle" />
              <PetitGpsStatusPill label="ATENÇÃO" state="error" />
            </div>
          </div>
        </section>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Instrução
          </h2>
          <PetitGpsInstructionCard />
        </div>
        <div className="space-y-3 rounded-2xl border bg-card p-5">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Telemetria
          </h2>
          <PetitGpsTelemetryRow />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-5 text-card-foreground">
        <div className="max-w-xl">
          <PetitGpsProgressBar />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border bg-card p-5 text-card-foreground">
        <h2 className="font-semibold">Princípios de uso</h2>
        <Guidelines items={[
          { kind: 'do', text: 'Reserve o turquesa para ações, seleção e progresso ativos.' },
          { kind: 'do', text: 'Use cinza em explicações e metadados; mantenha valores importantes em alto contraste.' },
          { kind: 'do', text: 'Acompanhe chips de estado com rótulos claros; cor não deve ser o único sinal.' },
          { kind: 'dont', text: 'Não use o turquesa para comunicar erro; mantenha o vermelho para estados destrutivos.' },
        ]} />
      </section>
    </div>
  );
}

export function BrandLogoPage() {
  return (
    <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
      <div className="rounded-2xl border bg-card p-5">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="Símbolo PetitGPS"
          className="aspect-square w-full rounded-2xl"
        />
      </div>
      <section className="space-y-3 rounded-2xl border bg-card p-6">
        <h2 className="font-semibold">Símbolo de navegação</h2>
        <p className="text-sm text-muted-foreground">
          A forma e o traço foram preservados do ícone do projeto. Apenas o fundo
          amarelo foi substituído pelo azul-turquesa nesta variante de inspiração.
        </p>
        <div className="rounded-xl bg-background p-4 text-sm text-muted-foreground">
          Arquivo primário: <code>logo-turquoise.png</code>
        </div>
      </section>
    </div>
  );
}

export function ColorsPage() {
  return (
    <div className="space-y-8 rounded-xl border bg-card p-6 text-card-foreground">
      <section className="space-y-4">
        <div>
          <h2 className="font-semibold">Brand colors</h2>
          <p className="text-sm text-muted-foreground">
            The core roles used for emphasis, supporting actions, and accents.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {CORE_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-semibold">Semantic and surface colors</h2>
          <p className="text-sm text-muted-foreground">
            Roles for text, backgrounds, borders, muted content, and danger.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {SUPPORTING_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function FontsPage() {
  return (
    <div className="space-y-8 rounded-xl border bg-card p-6 text-card-foreground">
      <section>
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Font family
        </h2>
        <p className="mt-4 text-4xl font-bold">The quick brown fox</p>
        <p className="mt-2 text-sm text-muted-foreground">
          The token font family is applied across this entire preview.
        </p>
      </section>

      <section className="space-y-4 border-t pt-6">
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Type scale
        </h2>
        {TYPE_SCALE.map((entry) => (
          <div key={entry.label} className="grid gap-2 sm:grid-cols-[88px_1fr]">
            <span className="pt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {entry.label}
            </span>
            <p className={entry.className}>Build products people understand.</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function LayoutPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-semibold">Spacing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The spacing scale, derived from the base spacing token.
        </p>
        <div className="mt-6 space-y-4">
          {SPACING_SCALE.map((space) => (
            <div key={space.label} className="flex items-center gap-4">
              <span className="w-8 text-xs text-muted-foreground">
                {space.label}
              </span>
              <div className={`h-3 rounded-full bg-primary ${space.className}`} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-semibold">Radius</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Corner treatments derive from the base radius token.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          {[
            { label: 'Small', className: 'rounded-sm' },
            { label: 'Medium', className: 'rounded-md' },
            { label: 'Large', className: 'rounded-lg' },
            { label: 'Extra large', className: 'rounded-xl' },
          ].map((radius) => (
            <div
              key={radius.label}
              className={`flex h-24 items-end border bg-muted p-3 ${radius.className}`}
            >
              <span className="text-xs font-medium">{radius.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
