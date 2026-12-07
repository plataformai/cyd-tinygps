import { PetitGpsStatusPill } from '../../components/ui/petitgps-status-pill';

export function PetitGpsStatusPillDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <PetitGpsStatusPill label="CONECTADO" />
      <PetitGpsStatusPill label="AGUARDANDO" state="idle" />
      <PetitGpsStatusPill label="ATENÇÃO" state="error" />
    </div>
  );
}
