export type TelemetryValue = {
  label: string;
  value: string;
  unit?: string;
};

export function PetitGpsTelemetryRow({
  values = [
    { label: 'Velocidade', value: '48', unit: 'km/h' },
    { label: 'Rumo GPS', value: 'NE' },
    { label: 'Restante', value: '3,9', unit: 'km' },
  ],
}: {
  values?: TelemetryValue[];
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {values.map(({ label, value, unit }) => (
        <div key={label} className="min-w-0">
          <p className="truncate text-[9px] font-bold uppercase leading-4 tracking-[0.12em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-1 truncate text-lg font-semibold tabular-nums text-foreground">
            {value}
            {unit ? <span className="ml-1 text-xs font-medium text-muted-foreground">{unit}</span> : null}
          </p>
        </div>
      ))}
    </div>
  );
}
