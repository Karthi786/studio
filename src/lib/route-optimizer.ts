
/**
 * @fileOverview Route Optimization Utility for Civic Collection.
 * Implements a simple greedy "Nearest Neighbor" algorithm to optimize collection paths.
 */

export type Point = {
  id: string;
  lat: number;
  lng: number;
  priority: number;
};

/**
 * Calculates distance between two coordinates using Haversine formula (approximation).
 */
function getDistance(p1: Point, p2: Point): number {
  const R = 6371; // Earth radius in km
  const dLat = (p2.lat - p1.lat) * Math.PI / 180;
  const dLng = (p2.lng - p1.lng) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(p1.lat * Math.PI / 180) * Math.cos(p2.lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Optimizes the route starting from a hub point (e.g., depot).
 * Greedy approach: always go to the nearest high-priority point next.
 */
export function optimizeRoute(startPoint: Point, targets: Point[]): Point[] {
  let current = startPoint;
  let unvisited = [...targets].sort((a, b) => b.priority - a.priority); // Start with priority bias
  const route: Point[] = [startPoint];

  while (unvisited.length > 0) {
    // Find nearest point among the remaining high-priority candidates
    let nearestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const d = getDistance(current, unvisited[i]);
      // Weight distance by inverse of priority to favor urgent spots
      const weightedDistance = d / (unvisited[i].priority / 5); 
      if (weightedDistance < minDistance) {
        minDistance = weightedDistance;
        nearestIndex = i;
      }
    }

    current = unvisited[nearestIndex];
    route.push(current);
    unvisited.splice(nearestIndex, 1);
  }

  return route;
}
