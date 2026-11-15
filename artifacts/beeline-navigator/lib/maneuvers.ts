import catalog from './maneuver-catalog.json';

export type Maneuver = keyof typeof catalog.maneuvers;
export const maneuvers = catalog.maneuvers;
export const maneuverIds = Object.keys(maneuvers) as Maneuver[];
export const maneuverReferences = catalog.references;
export function isManeuver(value: unknown): value is Maneuver {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(maneuvers, value);
}
