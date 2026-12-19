import { distanceBetween } from './places.mjs?v=guide';

const WALK_SPEED = 1.45;

export function createSimulation(route, update, stateChanged) {
  const lengths = route.slice(1).map((end, index) => distanceBetween(route[index], end));
  const cumulative = [0];
  for (const length of lengths) cumulative.push(cumulative.at(-1)+length);
  let segment = 0;
  let travelled = 0;
  let previousTime = null;
  let frame = null;
  let state = 'ready';
  let speed = 1;

  function setState(next) {
    state = next;
    stateChanged(state);
  }

  function tick(time) {
    const seconds = previousTime === null ? 0 : Math.min((time - previousTime) / 1000, 0.1);
    previousTime = time;
    travelled += seconds * WALK_SPEED * speed;

    while (segment < lengths.length && travelled >= lengths[segment]) {
      travelled -= lengths[segment];
      segment += 1;
      update(route[segment], segment, true);
      if (route[segment].pause && segment < lengths.length) {
        travelled = 0;
        frame = null;
        setState('paused');
        return;
      }
    }
    if (segment === lengths.length) {
      frame = null;
      setState('finished');
      return;
    }

    const start = route[segment];
    const end = route[segment + 1];
    const fraction = travelled / lengths[segment];
    update({
      lat: start.lat + (end.lat - start.lat) * fraction,
      lng: start.lng + (end.lng - start.lng) * fraction
    }, segment, false);
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (state === 'walking') setState('paused');
  }

  function reset() {
    pause();
    segment = 0;
    travelled = 0;
    setState('ready');
  }

  function toggle() {
    if (state === 'walking') {
      pause();
      return;
    }
    if (state === 'finished') reset();
    if (state === 'ready') update(route[0], 0, true);
    previousTime = null;
    setState('walking');
    frame = requestAnimationFrame(tick);
  }

  return {
    toggle, reset,
    setSpeed: value => { speed = Number(value); },
    get step() { return route[segment].step ?? 0; },
    get metres() { return Math.min(cumulative.at(-1), cumulative[segment]+travelled); },
    get state() { return state; }
  };
}
