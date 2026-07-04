// Minimal type surface for the mapshaper Node API we use (it ships no types).
declare module "mapshaper" {
  export function applyCommands(
    commands: string,
    input: Record<string, string | Buffer>,
  ): Promise<Record<string, string | Buffer>>;
}
