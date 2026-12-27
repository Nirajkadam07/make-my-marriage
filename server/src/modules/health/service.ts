export function getHealth() {
  return { status: "ok" as const, time: new Date().toISOString() };
}
