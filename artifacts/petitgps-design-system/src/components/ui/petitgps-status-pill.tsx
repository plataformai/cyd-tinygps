import { Badge } from './badge';

export function PetitGpsStatusPill({
  label,
  state = 'active',
}: {
  label: string;
  state?: 'active' | 'idle' | 'error';
}) {
  const style = {
    active: 'bg-accent text-accent-foreground',
    idle: 'bg-secondary text-secondary-foreground',
    error: 'bg-destructive text-destructive-foreground',
  }[state];

  return (
    <Badge className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.08em] ${style}`}>
      {label}
    </Badge>
  );
}
