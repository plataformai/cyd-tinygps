import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeNavigationCommand, parseMapsInstruction } from '../lib/navigation.ts';
import { maneuvers, maneuverIds, isManeuver } from '../lib/maneuvers.ts';

const notification = (iconManeuver, fields = {}) => ({
  packageName: 'com.google.android.apps.maps', title: '140 m', text: 'Av. Exemplo',
  bigText: '', subText: '13min · 3,9 km · Chegada: 15:09', postedAt: 1, iconManeuver, ...fields,
});

test('all 20 types fit the BLE command and preserve the semantic identifier', () => {
  assert.equal(maneuverIds.length, 20);
  for (const maneuver of maneuverIds) {
    const command = makeNavigationCommand({ maneuver, label: maneuvers[maneuver].label, distanceMeters: 350, road: 'TESTE DE BANCADA' });
    assert.ok(Buffer.byteLength(command) <= 180);
    assert.equal(JSON.parse(command).maneuver, maneuver);
  }
  assert.equal(isManeuver('__proto__'), false);
  assert.equal(isManeuver('toString'), false);
  assert.equal(isManeuver('unknown'), false);
});

test('all confirmed samples override road-only guidance without borrowing journey distance', () => {
  const data = JSON.parse(readFileSync(new URL('../../../docs/navigation/maps-arrow-samples.json', import.meta.url)));
  for (const { maneuver } of data.samples) {
    const turn = parseMapsInstruction(notification(maneuver));
    assert.equal(turn.maneuver, maneuver);
    assert.equal(turn.distanceMeters, 140);
    assert.equal(turn.road, 'Av. Exemplo');
  }
});

test('initial orientation, convergence and destination remain distinct; no arrival state is fabricated', () => {
  for (const id of ['depart', 'destination', 'merge', 'fork_right', 'straight']) {
    const turn = parseMapsInstruction(notification(id, { title: '', text: '' }));
    assert.equal(turn.maneuver, id);
    assert.equal(turn.distanceMeters, null);
    assert.equal('arrived' in turn, false);
  }
  assert.equal(parseMapsInstruction(notification('fork_right', { packageName: 'other.app' })), null);
});

test('unconfirmed associations and unknown images do not become guessed turns', () => {
  for (const id of ['merge_left', 'merge_right', 'destination_left', 'destination_right', 'alien']) {
    const turn = parseMapsInstruction(notification(id));
    assert.equal(turn.maneuver, 'text');
  }
});
