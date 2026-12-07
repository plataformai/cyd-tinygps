import { CornerUpRight, MapPin } from 'lucide-react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from './card';

export function PetitGpsInstructionCard({
  instruction = 'Vire à direita',
  distance = '180',
  street = 'Av. Exemplo',
}: {
  instruction?: string;
  distance?: string;
  street?: string;
}) {
  return (
    <Card className="overflow-hidden rounded-2xl border-0 bg-card shadow-none">
      <CardHeader className="flex-row items-center justify-between gap-4 p-5 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            <CornerUpRight aria-hidden="true" size={24} strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Próxima instrução
            </p>
            <p className="mt-1 truncate text-base font-semibold text-card-foreground">
              {instruction}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl font-bold leading-none tracking-tight text-card-foreground">
            {distance}
          </p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground">
            METROS
          </p>
        </div>
      </CardHeader>
      <CardFooter className="gap-2 border-t border-border px-5 py-3 text-sm text-card-foreground">
        <MapPin aria-hidden="true" size={15} className="shrink-0 text-primary" />
        <span className="truncate">{street}</span>
      </CardFooter>
      <CardContent className="sr-only">Exemplo visual de orientação de navegação.</CardContent>
    </Card>
  );
}
