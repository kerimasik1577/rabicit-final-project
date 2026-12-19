import { localDirections } from '../planner/network.mjs?v=guide';
import { distanceBetween } from './places.mjs?v=guide';

const ROUTER = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';
const MOVE_METERS = 50;
const RETRY_MS = 15_000;
const MIN_REQUEST_GAP_MS = 1100;

export async function fetchWalkingRoute(from, to, signal) {
  const coordinates = [from, to].map(({ lat, lng }) => `${lng.toFixed(6)},${lat.toFixed(6)}`).join(';');
  const options = new URLSearchParams({
    alternatives: 'true', geometries: 'geojson', overview: 'full', steps: 'false',
    radiuses: '100;120'
  });
  const response = await fetch(`${ROUTER}${coordinates}?${options}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)])
  });
  const data = await response.json();
  if (data.code === 'NoRoute' || data.code === 'NoSegment') return null;
  if (!response.ok || data.code !== 'Ok' || !Array.isArray(data.routes)) {
    throw new Error('Walking router returned an invalid response');
  }
  let shortest;
  for (const route of data.routes) {
    const coordinates = route.geometry?.coordinates;
    if (!Number.isFinite(route.distance) || route.distance < 0
      || !Number.isFinite(route.duration) || route.duration < 0
      || !Array.isArray(coordinates) || coordinates.length < 2
      || !coordinates.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite))) continue;
    if (!shortest || route.distance < shortest.distance) shortest = route;
  }
  if (!shortest) return null;
  return {
    distance: shortest.distance, duration: shortest.duration,
    line: shortest.geometry.coordinates.map(([lng, lat]) => [lat, lng])
  };
}

export function createWalkingDirections(show,quiet=false) {
  let targetId;
  let requestedFrom;
  let current;
  let requestTime = -Infinity;
  let lastFailure = -Infinity;
  let hasRoute = false;

  function clear() {
    current?.abort();
    current = undefined;
    targetId = requestedFrom = undefined;
    lastFailure = -Infinity;
    hasRoute = false;
    show({ state: 'idle' });
  }

  async function update(origin, target) {
    if (target.id !== targetId) {
      clear();
      targetId = target.id;
      show({ state: 'loading', target });
    }

    if (distanceBetween(origin, target) <= 22) {
      current?.abort();
      current = undefined;
      hasRoute = false;
      requestedFrom = undefined;
      show({ state: 'near', target });
      return;
    }

    const now = performance.now();
    if (current || now - requestTime < MIN_REQUEST_GAP_MS) return;
    if (requestedFrom && distanceBetween(requestedFrom, origin) < MOVE_METERS
      && (hasRoute || now - lastFailure < RETRY_MS)) return;

    const controller = new AbortController();
    current = controller;
    requestedFrom = origin;
    requestTime = now;
    if (!hasRoute) show({ state: 'loading', target });
    try {
      const route = localDirections(origin,target,quiet) ?? await fetchWalkingRoute(origin, target, controller.signal);
      if (controller !== current) return;
      if (route) {
        const fit = !hasRoute;
        hasRoute = true;
        show({ state: 'ready', target, route, fit });
      } else {
        hasRoute = false;
        lastFailure = performance.now();
        show({ state: 'missing', target });
      }
    } catch {
      if (controller !== current) return;
      hasRoute = false;
      lastFailure = performance.now();
      show({ state: 'error', target });
    } finally {
      if (controller === current) current = undefined;
    }
  }

  return { clear, update };
}
