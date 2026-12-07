import { Bluetooth } from 'lucide-react';
import { PetitGpsActionButton } from '../../components/ui/petitgps-action-button';

export function PetitGpsActionButtonDemo() {
  return (
    <div className="grid max-w-lg gap-4">
      <PetitGpsActionButton icon={<Bluetooth size={17} aria-hidden="true" />} />
      <PetitGpsActionButton disabled>Indisponível</PetitGpsActionButton>
    </div>
  );
}
