declare module "vtracer-wasm" {
  export function to_svg(
    pixels: Uint8Array,
    width: number,
    height: number,
    config: {
      color_mode?: "Color" | "Binary";
      hierarchical?: "Stacked" | "Cutout";
      filter_speckle?: number;
      color_precision?: number;
      layer_difference?: number;
      corner_threshold?: number;
      length_threshold?: number;
      max_iterations?: number;
      splice_threshold?: number;
      path_precision?: number;
    }
  ): string;

  export default function init(): Promise<void>;
}
