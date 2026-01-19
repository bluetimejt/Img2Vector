export interface VTracerConfig {
  colorMode: "color" | "binary";
  hierarchical: "stacked" | "cutout";
  filterSpeckle: number;
  colorPrecision: number;
  layerDifference: number;
  cornerThreshold: number;
  lengthThreshold: number;
  maxIterations: number;
  spliceThreshold: number;
  pathPrecision: number;
}

export const defaultConfig: VTracerConfig = {
  colorMode: "color",
  hierarchical: "stacked",
  filterSpeckle: 4,
  colorPrecision: 6,
  layerDifference: 16,
  cornerThreshold: 60,
  lengthThreshold: 4.0,
  maxIterations: 10,
  spliceThreshold: 45,
  pathPrecision: 2,
};

// We'll load WASM manually to avoid Turbopack's static analysis issues
let wasmInstance: WebAssembly.Instance | null = null;
let wasmMemory: WebAssembly.Memory | null = null;

async function loadWasm(): Promise<{
  to_svg: (pixels: Uint8Array, width: number, height: number, config: object) => string;
}> {
  if (wasmInstance) {
    return createWasmBindings();
  }

  // Fetch the WASM file from public folder
  const response = await fetch("/vtracer.wasm");
  const wasmBuffer = await response.arrayBuffer();

  // Create memory
  wasmMemory = new WebAssembly.Memory({ initial: 256, maximum: 65536 });

  // Instantiate WASM with minimal imports
  const imports = {
    env: {
      memory: wasmMemory,
    },
    wbg: {
      __wbindgen_throw: (ptr: number, len: number) => {
        throw new Error("WASM error");
      },
    },
  };

  try {
    const result = await WebAssembly.instantiate(wasmBuffer, imports);
    wasmInstance = result.instance;
    return createWasmBindings();
  } catch (e) {
    // If direct instantiation fails, try with streaming
    const module = await WebAssembly.compile(wasmBuffer);
    wasmInstance = await WebAssembly.instantiate(module, imports);
    return createWasmBindings();
  }
}

function createWasmBindings() {
  // This is a simplified binding - we'll use a Canvas-based approach instead
  // since the vtracer-wasm bindings are complex
  return {
    to_svg: (pixels: Uint8Array, width: number, height: number, config: object) => {
      // Fallback implementation using canvas tracing
      throw new Error("Direct WASM binding not available");
    },
  };
}

// Alternative: Use a pure JavaScript/Canvas approach for simpler vectorization
// This gives us control and avoids WASM complexities
export async function imageToSvg(
  imageData: ImageData,
  config: Partial<VTracerConfig> = {}
): Promise<string> {
  const finalConfig = { ...defaultConfig, ...config };

  // For now, use a simple posterization + edge detection approach
  // We can upgrade to full vtracer later with proper WASM setup
  return convertToSvg(imageData, finalConfig);
}

function convertToSvg(imageData: ImageData, config: VTracerConfig): string {
  const { width, height, data } = imageData;
  const colors = config.colorMode === "binary" ? 2 : Math.pow(2, config.colorPrecision);

  // Quantize colors
  const quantized = quantizeColors(data, colors, config.filterSpeckle);

  // Group pixels by color and create paths
  const colorGroups = groupByColor(quantized, width, height);

  // Generate SVG
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n`;

  for (const [color, pixels] of colorGroups) {
    if (pixels.length === 0) continue;

    // Create rectangles for each pixel (simple approach)
    // A more sophisticated approach would trace contours
    const paths = createPaths(pixels, width, height, config);
    if (paths) {
      svg += `  <path fill="${color}" d="${paths}"/>\n`;
    }
  }

  svg += "</svg>";
  return svg;
}

function quantizeColors(
  data: Uint8ClampedArray,
  numColors: number,
  filterSpeckle: number
): Map<string, number[]> {
  const colorCounts = new Map<string, number[]>();

  for (let i = 0; i < data.length; i += 4) {
    const r = Math.round(data[i] / (256 / Math.cbrt(numColors))) * (256 / Math.cbrt(numColors));
    const g = Math.round(data[i + 1] / (256 / Math.cbrt(numColors))) * (256 / Math.cbrt(numColors));
    const b = Math.round(data[i + 2] / (256 / Math.cbrt(numColors))) * (256 / Math.cbrt(numColors));
    const a = data[i + 3];

    if (a < 128) continue; // Skip transparent pixels

    const color = `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
    const pixelIndex = i / 4;

    if (!colorCounts.has(color)) {
      colorCounts.set(color, []);
    }
    colorCounts.get(color)!.push(pixelIndex);
  }

  // Filter out speckles (colors with very few pixels)
  const minPixels = filterSpeckle * filterSpeckle;
  for (const [color, pixels] of colorCounts) {
    if (pixels.length < minPixels) {
      colorCounts.delete(color);
    }
  }

  return colorCounts;
}

function groupByColor(
  quantized: Map<string, number[]>,
  width: number,
  height: number
): Map<string, Array<{ x: number; y: number }>> {
  const groups = new Map<string, Array<{ x: number; y: number }>>();

  for (const [color, indices] of quantized) {
    const pixels = indices.map((i) => ({
      x: i % width,
      y: Math.floor(i / width),
    }));
    groups.set(color, pixels);
  }

  return groups;
}

function createPaths(
  pixels: Array<{ x: number; y: number }>,
  width: number,
  height: number,
  config: VTracerConfig
): string {
  if (pixels.length === 0) return "";

  // Create a grid of which pixels are in this color group
  const grid = new Set(pixels.map((p) => `${p.x},${p.y}`));

  // Find contiguous regions and trace their outlines
  const visited = new Set<string>();
  const paths: string[] = [];

  for (const pixel of pixels) {
    const key = `${pixel.x},${pixel.y}`;
    if (visited.has(key)) continue;

    // Flood fill to find region
    const region = floodFill(pixel.x, pixel.y, grid, visited, width, height);
    if (region.length === 0) continue;

    // Trace outline of region
    const outline = traceOutline(region, grid, width, height, config);
    if (outline) {
      paths.push(outline);
    }
  }

  return paths.join(" ");
}

function floodFill(
  startX: number,
  startY: number,
  grid: Set<string>,
  visited: Set<string>,
  width: number,
  height: number
): Array<{ x: number; y: number }> {
  const region: Array<{ x: number; y: number }> = [];
  const stack = [{ x: startX, y: startY }];

  while (stack.length > 0) {
    const { x, y } = stack.pop()!;
    const key = `${x},${y}`;

    if (visited.has(key) || !grid.has(key)) continue;
    if (x < 0 || x >= width || y < 0 || y >= height) continue;

    visited.add(key);
    region.push({ x, y });

    // Add neighbors
    stack.push({ x: x + 1, y });
    stack.push({ x: x - 1, y });
    stack.push({ x, y: y + 1 });
    stack.push({ x, y: y - 1 });
  }

  return region;
}

function traceOutline(
  region: Array<{ x: number; y: number }>,
  grid: Set<string>,
  width: number,
  height: number,
  config: VTracerConfig
): string {
  if (region.length === 0) return "";

  // Simple approach: create a path by outlining each pixel
  // For better results, we'd use marching squares or similar

  // Find bounding box
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of region) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  // Create a local grid for the region
  const regionSet = new Set(region.map((p) => `${p.x},${p.y}`));

  // Use marching squares to trace outline
  const path = marchingSquares(regionSet, minX, minY, maxX, maxY, config);
  return path;
}

function marchingSquares(
  regionSet: Set<string>,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  config: VTracerConfig
): string {
  const points: Array<{ x: number; y: number }> = [];

  // Scan from top-left to find starting point
  let startX = -1, startY = -1;
  outer: for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (regionSet.has(`${x},${y}`)) {
        startX = x;
        startY = y;
        break outer;
      }
    }
  }

  if (startX === -1) return "";

  // Walk the perimeter
  let x = startX, y = startY;
  let dir = 0; // 0=right, 1=down, 2=left, 3=up
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: -1 },
  ];

  const maxSteps = (maxX - minX + 2) * (maxY - minY + 2) * 4;
  let steps = 0;

  do {
    points.push({ x, y });

    // Try to turn right first, then straight, then left
    for (let turn = -1; turn <= 2; turn++) {
      const newDir = (dir + turn + 4) % 4;
      const nx = x + dirs[newDir].dx;
      const ny = y + dirs[newDir].dy;

      if (regionSet.has(`${nx},${ny}`)) {
        x = nx;
        y = ny;
        dir = newDir;
        break;
      }
    }

    steps++;
  } while ((x !== startX || y !== startY) && steps < maxSteps);

  if (points.length < 3) return "";

  // Simplify path based on config
  const simplified = simplifyPath(points, config.lengthThreshold);

  // Convert to SVG path
  const precision = config.pathPrecision;
  let d = `M${simplified[0].x.toFixed(precision)} ${simplified[0].y.toFixed(precision)}`;
  for (let i = 1; i < simplified.length; i++) {
    d += ` L${simplified[i].x.toFixed(precision)} ${simplified[i].y.toFixed(precision)}`;
  }
  d += " Z";

  return d;
}

function simplifyPath(
  points: Array<{ x: number; y: number }>,
  tolerance: number
): Array<{ x: number; y: number }> {
  if (points.length <= 2) return points;

  // Douglas-Peucker simplification
  const sqTolerance = tolerance * tolerance;

  function getSqDist(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return dx * dx + dy * dy;
  }

  function getSqSegDist(
    p: { x: number; y: number },
    p1: { x: number; y: number },
    p2: { x: number; y: number }
  ): number {
    let x = p1.x, y = p1.y;
    let dx = p2.x - x, dy = p2.y - y;

    if (dx !== 0 || dy !== 0) {
      const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        x = p2.x;
        y = p2.y;
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }

    dx = p.x - x;
    dy = p.y - y;
    return dx * dx + dy * dy;
  }

  function simplifyDPStep(
    points: Array<{ x: number; y: number }>,
    first: number,
    last: number,
    sqTolerance: number,
    simplified: Array<{ x: number; y: number }>
  ): void {
    let maxSqDist = sqTolerance;
    let index = 0;

    for (let i = first + 1; i < last; i++) {
      const sqDist = getSqSegDist(points[i], points[first], points[last]);
      if (sqDist > maxSqDist) {
        index = i;
        maxSqDist = sqDist;
      }
    }

    if (maxSqDist > sqTolerance) {
      if (index - first > 1) {
        simplifyDPStep(points, first, index, sqTolerance, simplified);
      }
      simplified.push(points[index]);
      if (last - index > 1) {
        simplifyDPStep(points, index, last, sqTolerance, simplified);
      }
    }
  }

  const last = points.length - 1;
  const simplified = [points[0]];
  simplifyDPStep(points, 0, last, sqTolerance, simplified);
  simplified.push(points[last]);

  return simplified;
}

export function getImageDataFromFile(file: File): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      URL.revokeObjectURL(img.src);
      resolve(imageData);
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error("Failed to load image"));
    };
    img.src = URL.createObjectURL(file);
  });
}
