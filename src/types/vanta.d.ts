declare module "vanta/dist/vanta.birds.min" {
  const BIRDS: (options: Record<string, unknown>) => { destroy: () => void };
  export default BIRDS;
}

declare module "three" {
  const THREE: Record<string, unknown>;
  export = THREE;
}
