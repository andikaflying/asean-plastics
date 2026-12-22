/**
 * Compares two `major.minor.patch` strings. Returns a negative number when
 * `a < b`, 0 when equal, positive when `a > b`; `null` if either is malformed.
 */
export function compareSemver(a: string, b: string): number | null {
  const partsA = parseSemver(a);
  const partsB = parseSemver(b);
  if (!partsA || !partsB) return null;

  const [majorA, minorA, patchA] = partsA;
  const [majorB, minorB, patchB] = partsB;

  return majorA - majorB || minorA - minorB || patchA - patchB;
}

function parseSemver(value: string): [number, number, number] | null {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value.trim());
  if (!match) return null;

  return [Number(match[1]), Number(match[2]), Number(match[3])];
}
