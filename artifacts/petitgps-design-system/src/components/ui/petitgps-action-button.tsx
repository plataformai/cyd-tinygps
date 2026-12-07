import type { ReactNode } from 'react';
import { Button } from './button';

export function PetitGpsActionButton({
  children = 'Conectar PetitGPS',
  icon,
  disabled = false,
}: {
  children?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Button size="lg" disabled={disabled} className="min-h-11 w-full gap-2 rounded-xl">
      {icon}
      {children}
    </Button>
  );
}
