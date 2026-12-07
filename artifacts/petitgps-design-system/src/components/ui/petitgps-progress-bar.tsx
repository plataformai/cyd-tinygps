import { Progress } from './progress';

export function PetitGpsProgressBar({
  value = 58,
}: {
  value?: number;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className="space-y-2" aria-label={`Progresso da rota: ${clamped}%`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-foreground">Progresso da rota</span>
        <span className="text-xs font-bold tabular-nums text-primary">{clamped}%</span>
      </div>
      <Progress value={clamped} className="h-3 bg-muted [&>div]:bg-primary" />
    </div>
  );
}
