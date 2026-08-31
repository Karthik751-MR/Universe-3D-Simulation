// Simplex noise implementation for procedural generation
class SimplexNoise {
  constructor(seed = Math.random()) {
    this.grad3 = [
      [1, 1, 0],
      [-1, 1, 0],
      [1, -1, 0],
      [-1, -1, 0],
      [1, 0, 1],
      [-1, 0, 1],
      [1, 0, -1],
      [-1, 0, -1],
      [0, 1, 1],
      [0, -1, 1],
      [0, 1, -1],
      [0, -1, -1],
    ];

    this.p = [];
    for (let i = 0; i < 256; i++) {
      this.p[i] = Math.floor(this.seededRandom(seed + i) * 256);
    }

    this.perm = [];
    this.permMod12 = [];
    for (let i = 0; i < 512; i++) {
      this.perm[i] = this.p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  seededRandom(seed) {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  dot(g, x, y) {
    return g[0] * x + g[1] * y;
  }

  noise2D(xin, yin) {
    const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
    const s = (xin + yin) * F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);

    const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
    const t = (i + j) * G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;

    let i1, j1;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }

    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1.0 + 2.0 * G2;
    const y2 = y0 - 1.0 + 2.0 * G2;

    const ii = i & 255;
    const jj = j & 255;
    const gi0 = this.permMod12[ii + this.perm[jj]];
    const gi1 = this.permMod12[ii + i1 + this.perm[jj + j1]];
    const gi2 = this.permMod12[ii + 1 + this.perm[jj + 1]];

    let n0, n1, n2;

    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 < 0) n0 = 0.0;
    else {
      t0 *= t0;
      n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0);
    }

    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 < 0) n1 = 0.0;
    else {
      t1 *= t1;
      n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1);
    }

    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 < 0) n2 = 0.0;
    else {
      t2 *= t2;
      n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2);
    }

    return 70.0 * (n0 + n1 + n2);
  }

  // Fractal noise for more complex patterns
  fractalNoise2D(x, y, octaves = 4, persistence = 0.5, scale = 1) {
    let value = 0;
    let amplitude = 1;
    let frequency = scale;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      value += this.noise2D(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return value / maxValue;
  }

  // 3D noise for volumetric effects
  noise3D(x, y, z) {
    return (this.noise2D(x, y) + this.noise2D(y, z) + this.noise2D(z, x)) / 3;
  }
}

// Utility functions for procedural generation
class ProceduralUtils {
  static generatePlanetTexture(size, seed, type = "earth") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const noise = new SimplexNoise(seed);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;

        const nx = x / size;
        const ny = y / size;

        let height = noise.fractalNoise2D(nx * 8, ny * 8, 6, 0.6, 1);
        height = (height + 1) / 2; // Normalize to 0-1

        let r, g, b;

        if (type === "earth") {
          if (height < 0.3) {
            // Deep ocean
            r = 0;
            g = 50;
            b = 100;
          } else if (height < 0.4) {
            // Shallow water
            r = 0;
            g = 100;
            b = 150;
          } else if (height < 0.45) {
            // Beach/coast
            r = 200;
            g = 180;
            b = 140;
          } else if (height < 0.7) {
            // Plains/forest
            r = 50;
            g = 120;
            b = 50;
          } else if (height < 0.8) {
            // Hills
            r = 100;
            g = 80;
            b = 60;
          } else {
            // Mountains/snow
            r = 240;
            g = 240;
            b = 240;
          }
        } else if (type === "mars") {
          r = 150 + height * 50;
          g = 50 + height * 30;
          b = 30 + height * 20;
        } else if (type === "gas") {
          const bands =
            Math.sin(ny * 20 + noise.noise2D(nx * 4, ny * 4)) * 0.5 + 0.5;
          r = 200 + bands * 55;
          g = 150 + bands * 60;
          b = 100 + bands * 80;
        } else {
          // Generic rocky planet
          r = 80 + height * 100;
          g = 60 + height * 80;
          b = 40 + height * 60;
        }

        data[index] = Math.min(255, Math.max(0, r));
        data[index + 1] = Math.min(255, Math.max(0, g));
        data[index + 2] = Math.min(255, Math.max(0, b));
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  static generateStarField(count, spread = 1000) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Position
      positions[i3] = (Math.random() - 0.5) * spread;
      positions[i3 + 1] = (Math.random() - 0.5) * spread;
      positions[i3 + 2] = (Math.random() - 0.5) * spread;

      // Color (different star types)
      const temp = Math.random();
      if (temp < 0.3) {
        // Red giants
        colors[i3] = 1.0;
        colors[i3 + 1] = 0.3;
        colors[i3 + 2] = 0.1;
      } else if (temp < 0.6) {
        // Yellow stars (like our sun)
        colors[i3] = 1.0;
        colors[i3 + 1] = 1.0;
        colors[i3 + 2] = 0.8;
      } else if (temp < 0.85) {
        // White stars
        colors[i3] = 1.0;
        colors[i3 + 1] = 1.0;
        colors[i3 + 2] = 1.0;
      } else {
        // Blue giants
        colors[i3] = 0.7;
        colors[i3 + 1] = 0.8;
        colors[i3 + 2] = 1.0;
      }

      // Size
      sizes[i] = Math.random() * 2 + 0.5;
    }

    return { positions, colors, sizes };
  }

  static generateNormalMap(size, seed, type = "earth") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const noise = new SimplexNoise(seed * 1.5);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;

        const nx = x / size;
        const ny = y / size;

        // Sample height at current and neighboring pixels
        const heightL = noise.fractalNoise2D(
          (nx - 1 / size) * 16,
          ny * 16,
          4,
          0.5,
          1
        );
        const heightR = noise.fractalNoise2D(
          (nx + 1 / size) * 16,
          ny * 16,
          4,
          0.5,
          1
        );
        const heightD = noise.fractalNoise2D(
          nx * 16,
          (ny - 1 / size) * 16,
          4,
          0.5,
          1
        );
        const heightU = noise.fractalNoise2D(
          nx * 16,
          (ny + 1 / size) * 16,
          4,
          0.5,
          1
        );

        // Calculate normal vector
        const normalX = (heightL - heightR) * 0.5;
        const normalY = (heightD - heightU) * 0.5;
        const normalZ = 1.0;

        // Normalize and convert to 0-255 range
        const length = Math.sqrt(
          normalX * normalX + normalY * normalY + normalZ * normalZ
        );
        const r = ((normalX / length) * 0.5 + 0.5) * 255;
        const g = ((normalY / length) * 0.5 + 0.5) * 255;
        const b = ((normalZ / length) * 0.5 + 0.5) * 255;

        data[index] = r;
        data[index + 1] = g;
        data[index + 2] = b;
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  static generateBumpMap(size, seed, type = "earth") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const noise = new SimplexNoise(seed * 2.3);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;

        const nx = x / size;
        const ny = y / size;

        let height = noise.fractalNoise2D(nx * 32, ny * 32, 6, 0.4, 1);
        height = (height + 1) / 2; // Normalize to 0-1

        const value = height * 255;

        data[index] = value;
        data[index + 1] = value;
        data[index + 2] = value;
        data[index + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  static generateCloudTexture(size, seed) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    const noise = new SimplexNoise(seed * 3.7);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;

        const nx = x / size;
        const ny = y / size;

        // Generate cloud patterns
        let cloudDensity = noise.fractalNoise2D(nx * 8, ny * 8, 5, 0.6, 1);
        cloudDensity = Math.max(0, cloudDensity);

        // Add swirls and weather patterns
        const swirl =
          Math.sin(nx * 10 + noise.noise2D(nx * 4, ny * 4) * 3) * 0.3;
        cloudDensity += swirl;

        cloudDensity = Math.max(0, Math.min(1, cloudDensity));

        const alpha = cloudDensity > 0.3 ? (cloudDensity - 0.3) * 1.4 : 0;

        data[index] = 255; // White clouds
        data[index + 1] = 255;
        data[index + 2] = 255;
        data[index + 3] = alpha * 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }
}
