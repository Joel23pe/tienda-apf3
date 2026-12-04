/** Utilidad solo para pruebas: genera un JWT falso (sin firma real) con rol y expiración. */
export function fakeJwt(rol = 'ROLE_USER', expEnSegundos = 3600): string {
  const payload = { sub: 'test', rol, exp: Math.floor(Date.now() / 1000) + expEnSegundos };
  return `h.${btoa(JSON.stringify(payload))}.s`;
}