// Celestial Objects Classes

class CelestialBody {
  constructor(name, position, radius, type = "generic") {
    this.name = name;
    this.position = position;
    this.radius = radius;
    this.type = type;
    this.mesh = null;
    this.satellites = [];
    this.orbitalData = null;
    this.rotationSpeed = Math.random() * 0.02 + 0.001;
  }

  update(deltaTime) {
    if (this.mesh) {
      this.mesh.rotation.y += this.rotationSpeed * deltaTime;
    }

    // Update satellites
    this.satellites.forEach((satellite) => {
      satellite.update(deltaTime);
    });
  }

  addSatellite(satellite) {
    this.satellites.push(satellite);
  }
}

class Planet extends CelestialBody {
  constructor(name, position, radius, type, seed = Math.random()) {
    super(name, position, radius, "planet");
    this.planetType = type;
    this.seed = seed;
    this.atmosphere = null;
    this.rings = null;
    this.hasRings = false;
    this.atmosphereColor = new THREE.Color(0.5, 0.7, 1.0);
    this.createPlanet();
  }

  createPlanet() {
    // Create planet geometry with higher detail
    const geometry = new THREE.SphereGeometry(this.radius, 128, 128);

    // Generate procedural textures
    const textureCanvas = ProceduralUtils.generatePlanetTexture(
      1024,
      this.seed,
      this.planetType
    );
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Generate normal map for surface detail
    const normalCanvas = ProceduralUtils.generateNormalMap(
      512,
      this.seed,
      this.planetType
    );
    const normalMap = new THREE.CanvasTexture(normalCanvas);

    // Generate bump map for height variation
    const bumpCanvas = ProceduralUtils.generateBumpMap(
      512,
      this.seed,
      this.planetType
    );
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);

    // Create enhanced material based on planet type
    let material;
    if (this.planetType === "gas") {
      material = new THREE.MeshPhongMaterial({
        map: texture,
        normalMap: normalMap,
        normalScale: new THREE.Vector2(0.3, 0.3),
        transparent: true,
        opacity: 0.95,
        shininess: 30,
        specular: 0x222222,
      });
      this.hasRings = Math.random() > 0.3;
    } else if (this.planetType === "earth") {
      material = new THREE.MeshPhongMaterial({
        map: texture,
        normalMap: normalMap,
        bumpMap: bumpMap,
        bumpScale: 0.1,
        normalScale: new THREE.Vector2(0.5, 0.5),
        shininess: 100,
        specular: 0x111111,
      });
    } else {
      material = new THREE.MeshLambertMaterial({
        map: texture,
        normalMap: normalMap,
        bumpMap: bumpMap,
        bumpScale: 0.05,
      });
    }

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);
    this.mesh.userData = { celestialBody: this };
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;

    // Add atmosphere for applicable planets
    if (["earth", "gas"].includes(this.planetType)) {
      this.createAtmosphere();
    }

    // Add rings for gas giants
    if (this.hasRings) {
      this.createRings();
    }

    // Add clouds for Earth
    if (this.planetType === "earth") {
      this.createClouds();
    }
  }

  createAtmosphere() {
    const atmosGeometry = new THREE.SphereGeometry(this.radius * 1.02, 64, 64);
    const atmosMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: this.atmosphereColor },
      },
      vertexShader: `
                varying vec3 vNormal;
                varying vec3 vPosition;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    vPosition = position;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
      fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec3 vNormal;
                varying vec3 vPosition;
                void main() {
                    float intensity = pow(0.8 - dot(vNormal, vec3(0, 0, 1.0)), 2.0);
                    float turbulence = sin(vPosition.x * 10.0 + time) * sin(vPosition.y * 10.0 + time) * 0.1;
                    gl_FragColor = vec4(color, intensity + turbulence);
                }
            `,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });

    this.atmosphere = new THREE.Mesh(atmosGeometry, atmosMaterial);
    this.atmosphere.position.copy(this.position);
  }

  createClouds() {
    const cloudGeometry = new THREE.SphereGeometry(this.radius * 1.005, 64, 64);
    const cloudCanvas = ProceduralUtils.generateCloudTexture(512, this.seed);
    const cloudTexture = new THREE.CanvasTexture(cloudCanvas);

    const cloudMaterial = new THREE.MeshLambertMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });

    this.clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
    this.clouds.position.copy(this.position);
  }

  createRings() {
    const ringGeometry = new THREE.RingGeometry(
      this.radius * 1.2,
      this.radius * 2.8,
      128
    );

    // Create multiple ring layers with different properties
    const ringLayers = [
      { inner: 1.2, outer: 1.8, opacity: 0.8, color: 0xcccccc },
      { inner: 1.9, outer: 2.3, opacity: 0.6, color: 0xaaaaaa },
      { inner: 2.4, outer: 2.8, opacity: 0.4, color: 0x888888 },
    ];

    this.rings = new THREE.Group();

    ringLayers.forEach((layer, index) => {
      const layerGeometry = new THREE.RingGeometry(
        this.radius * layer.inner,
        this.radius * layer.outer,
        128
      );

      const ringMaterial = new THREE.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          color: { value: new THREE.Color(layer.color) },
          opacity: { value: layer.opacity },
        },
        vertexShader: `
                    varying vec2 vUv;
                    varying float vDistance;
                    void main() {
                        vUv = uv;
                        vDistance = length(position.xy);
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
        fragmentShader: `
                    uniform float time;
                    uniform vec3 color;
                    uniform float opacity;
                    varying vec2 vUv;
                    varying float vDistance;
                    void main() {
                        float noise = sin(vDistance * 50.0 + time * 2.0) * 0.1 + 0.9;
                        float alpha = opacity * noise;
                        gl_FragColor = vec4(color, alpha);
                    }
                `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const ringMesh = new THREE.Mesh(layerGeometry, ringMaterial);
      ringMesh.rotation.x = Math.PI / 2;
      this.rings.add(ringMesh);
    });

    this.rings.position.copy(this.position);
  }
}

class Moon extends CelestialBody {
  constructor(name, planet, distance, radius, speed = 0.01) {
    super(name, new THREE.Vector3(), radius, "moon");
    this.planet = planet;
    this.distance = distance;
    this.orbitalSpeed = speed;
    this.angle = Math.random() * Math.PI * 2;
    this.createMoon();
  }

  createMoon() {
    const geometry = new THREE.SphereGeometry(this.radius, 32, 32);
    const textureCanvas = ProceduralUtils.generatePlanetTexture(
      256,
      Math.random(),
      "moon"
    );
    const texture = new THREE.CanvasTexture(textureCanvas);
    const material = new THREE.MeshLambertMaterial({ map: texture });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.userData = { celestialBody: this };
    this.updatePosition();
  }

  update(deltaTime) {
    super.update(deltaTime);
    this.angle += this.orbitalSpeed * deltaTime;
    this.updatePosition();
  }

  updatePosition() {
    this.position.x =
      this.planet.position.x + Math.cos(this.angle) * this.distance;
    this.position.z =
      this.planet.position.z + Math.sin(this.angle) * this.distance;
    this.position.y = this.planet.position.y;

    if (this.mesh) {
      this.mesh.position.copy(this.position);
    }
  }
}

class Satellite extends CelestialBody {
  constructor(
    name,
    planet,
    distance,
    radius,
    speed = 0.05,
    type = "artificial"
  ) {
    super(name, new THREE.Vector3(), radius, "satellite");
    this.planet = planet;
    this.distance = distance;
    this.orbitalSpeed = speed;
    this.angle = Math.random() * Math.PI * 2;
    this.satelliteType = type;
    this.createSatellite();
  }

  createSatellite() {
    let geometry, material;

    if (this.satelliteType === "artificial") {
      // Create a simple satellite structure
      geometry = new THREE.BoxGeometry(
        this.radius,
        this.radius * 0.5,
        this.radius * 2
      );
      material = new THREE.MeshLambertMaterial({ color: 0x888888 });

      this.mesh = new THREE.Mesh(geometry, material);

      // Add solar panels
      const panelGeometry = new THREE.PlaneGeometry(
        this.radius * 3,
        this.radius
      );
      const panelMaterial = new THREE.MeshLambertMaterial({
        color: 0x000080,
        side: THREE.DoubleSide,
      });

      const leftPanel = new THREE.Mesh(panelGeometry, panelMaterial);
      leftPanel.position.x = -this.radius * 2;
      leftPanel.rotation.y = Math.PI / 2;
      this.mesh.add(leftPanel);

      const rightPanel = new THREE.Mesh(panelGeometry, panelMaterial);
      rightPanel.position.x = this.radius * 2;
      rightPanel.rotation.y = Math.PI / 2;
      this.mesh.add(rightPanel);
    } else {
      // Space debris or natural satellite
      geometry = new THREE.SphereGeometry(this.radius, 8, 8);
      material = new THREE.MeshLambertMaterial({ color: 0x444444 });
      this.mesh = new THREE.Mesh(geometry, material);
    }

    this.mesh.userData = { celestialBody: this };
    this.updatePosition();
  }

  update(deltaTime) {
    super.update(deltaTime);
    this.angle += this.orbitalSpeed * deltaTime;
    this.updatePosition();
  }

  updatePosition() {
    this.position.x =
      this.planet.position.x + Math.cos(this.angle) * this.distance;
    this.position.z =
      this.planet.position.z + Math.sin(this.angle) * this.distance;
    this.position.y =
      this.planet.position.y + Math.sin(this.angle * 2) * this.distance * 0.1;

    if (this.mesh) {
      this.mesh.position.copy(this.position);
    }
  }
}

class Star extends CelestialBody {
  constructor(name, position, radius, temperature = 5778) {
    super(name, position, radius, "star");
    this.temperature = temperature;
    this.luminosity = Math.pow(radius, 2) * Math.pow(temperature / 5778, 4);
    this.createStar();
  }

  createStar() {
    const geometry = new THREE.SphereGeometry(this.radius, 32, 32);

    // Color based on temperature
    let color;
    if (this.temperature < 3500) {
      color = new THREE.Color(1.0, 0.4, 0.2); // Red
    } else if (this.temperature < 5000) {
      color = new THREE.Color(1.0, 0.7, 0.4); // Orange
    } else if (this.temperature < 6000) {
      color = new THREE.Color(1.0, 1.0, 0.8); // Yellow
    } else if (this.temperature < 7500) {
      color = new THREE.Color(1.0, 1.0, 1.0); // White
    } else {
      color = new THREE.Color(0.7, 0.8, 1.0); // Blue
    }

    const material = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.9,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);

    // Add corona effect
    const coronaGeometry = new THREE.SphereGeometry(this.radius * 1.2, 16, 16);
    const coronaMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide,
    });

    this.corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
    this.corona.position.copy(this.position);

    // Add light source
    this.light = new THREE.PointLight(
      color,
      this.luminosity * 0.01,
      this.radius * 50
    );
    this.light.position.copy(this.position);

    this.mesh.userData = { celestialBody: this };
  }

  update(deltaTime) {
    super.update(deltaTime);

    // Animate corona
    if (this.corona) {
      this.corona.rotation.y += this.rotationSpeed * 0.5 * deltaTime;
      this.corona.material.opacity = 0.2 + Math.sin(Date.now() * 0.001) * 0.1;
    }
  }
}

class Galaxy {
  constructor(name, position, size, type = "spiral") {
    this.name = name;
    this.position = position;
    this.size = size;
    this.type = type;
    this.stars = [];
    this.nebulae = [];
    this.solarSystems = [];
    this.mesh = null;
    this.createGalaxy();
  }

  createGalaxy() {
    if (this.type === "spiral") {
      this.createSpiralGalaxy();
    } else {
      this.createEllipticalGalaxy();
    }
  }

  createSpiralGalaxy() {
    const starCount = 50000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;

      // Spiral arm calculation
      const angle = Math.random() * Math.PI * 6; // Multiple rotations
      const radius = Math.random() * this.size;
      const armOffset = Math.sin(angle * 2) * this.size * 0.1;

      const x = Math.cos(angle) * radius + armOffset;
      const z = Math.sin(angle) * radius + armOffset;
      const y = (Math.random() - 0.5) * this.size * 0.1;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      // Color variation
      const temp = Math.random();
      if (temp < 0.3) {
        colors[i3] = 1.0;
        colors[i3 + 1] = 0.3;
        colors[i3 + 2] = 0.1;
      } else if (temp < 0.6) {
        colors[i3] = 1.0;
        colors[i3 + 1] = 1.0;
        colors[i3 + 2] = 0.8;
      } else {
        colors[i3] = 0.7;
        colors[i3 + 1] = 0.8;
        colors[i3 + 2] = 1.0;
      }

      sizes[i] = Math.random() * 2 + 0.5;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
      fragmentShader: `
                varying vec3 vColor;
                void main() {
                    float dist = distance(gl_PointCoord, vec2(0.5));
                    if (dist > 0.5) discard;
                    float alpha = 1.0 - (dist * 2.0);
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
      transparent: true,
      vertexColors: true,
    });

    this.mesh = new THREE.Points(geometry, material);
    this.mesh.position.copy(this.position);
  }

  createEllipticalGalaxy() {
    const starCount = 30000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;

      // Elliptical distribution
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      const radius = Math.pow(Math.random(), 0.5) * this.size;

      positions[i3] = radius * Math.sin(theta) * Math.cos(phi);
      positions[i3 + 1] = radius * Math.sin(theta) * Math.sin(phi) * 0.3;
      positions[i3 + 2] = radius * Math.cos(theta);

      // Older, redder stars in elliptical galaxies
      colors[i3] = 1.0;
      colors[i3 + 1] = 0.6 + Math.random() * 0.4;
      colors[i3 + 2] = 0.3 + Math.random() * 0.3;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      vertexColors: true,
      size: 2,
      transparent: true,
      opacity: 0.8,
    });

    this.mesh = new THREE.Points(geometry, material);
    this.mesh.position.copy(this.position);
  }

  update(deltaTime) {
    if (this.mesh && this.mesh.material.uniforms) {
      this.mesh.material.uniforms.time.value += deltaTime;
    }

    if (this.mesh) {
      this.mesh.rotation.y += 0.0001 * deltaTime;
    }
  }
}

class Nebula {
  constructor(name, position, size, type = "emission") {
    this.name = name;
    this.position = position;
    this.size = size;
    this.type = type;
    this.mesh = null;
    this.createNebula();
  }

  createNebula() {
    const particleCount = 10000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const noise = new SimplexNoise(Math.random());

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // Create cloudy distribution
      const x = (Math.random() - 0.5) * this.size;
      const y = (Math.random() - 0.5) * this.size;
      const z = (Math.random() - 0.5) * this.size;

      // Use noise to create more realistic cloud structure
      const density = noise.noise3D(x * 0.01, y * 0.01, z * 0.01);
      if (density < 0.2) continue; // Skip low-density areas

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      // Color based on nebula type
      if (this.type === "emission") {
        colors[i3] = 1.0; // Red
        colors[i3 + 1] = 0.2;
        colors[i3 + 2] = 0.5;
      } else if (this.type === "reflection") {
        colors[i3] = 0.3; // Blue
        colors[i3 + 1] = 0.5;
        colors[i3 + 2] = 1.0;
      } else {
        colors[i3] = 0.8; // Planetary nebula
        colors[i3 + 1] = 1.0;
        colors[i3 + 2] = 0.6;
      }

      sizes[i] = Math.random() * 5 + 2;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
      },
      vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                uniform float time;
                void main() {
                    vColor = color;
                    vec3 pos = position;
                    pos += sin(time * 0.1 + position.x * 0.01) * 10.0;
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
      fragmentShader: `
                varying vec3 vColor;
                void main() {
                    float dist = distance(gl_PointCoord, vec2(0.5));
                    if (dist > 0.5) discard;
                    float alpha = 0.3 * (1.0 - (dist * 2.0));
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(geometry, material);
    this.mesh.position.copy(this.position);
  }

  update(deltaTime) {
    if (this.mesh && this.mesh.material.uniforms) {
      this.mesh.material.uniforms.time.value += deltaTime;
    }
  }
}
