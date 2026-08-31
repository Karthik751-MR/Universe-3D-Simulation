// Main Universe Class

class Universe {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      100000
    );
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.controls = null;

    // Universe objects
    this.galaxies = [];
    this.nebulae = [];
    this.solarSystems = [];
    this.stars = [];
    this.planets = [];
    this.comets = [];
    this.asteroids = [];
    this.starField = null;

    // Settings
    this.settings = {
      timeSpeed: 10,
      showOrbits: true,
      showNames: true,
      showNebulae: true,
      showStars: true,
    };

    // Animation
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.init();
    this.createUniverse();
    this.setupEventListeners();
    this.animate();
  }

  init() {
    // Renderer setup
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000011, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.8;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.container.appendChild(this.renderer.domElement);

    // Post-processing setup
    this.composer = new THREE.EffectComposer(this.renderer);
    this.renderPass = new THREE.RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    // Bloom effect for stars and lights
    this.bloomPass = new THREE.UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.2, // strength
      0.4, // radius
      0.85 // threshold
    );
    this.composer.addPass(this.bloomPass);

    // Camera setup
    this.camera.position.set(0, 50, 200);
    this.camera.far = 200000; // Increase far plane for large universe
    this.camera.updateProjectionMatrix();

    // Enhanced controls setup
    this.controls = new THREE.OrbitControls(
      this.camera,
      this.renderer.domElement
    );
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 0.1;
    this.controls.maxDistance = 100000;
    this.controls.enablePan = true;
    this.controls.panSpeed = 2;
    this.controls.rotateSpeed = 1;
    this.controls.zoomSpeed = 1.2;

    // Scene setup
    this.scene.fog = new THREE.FogExp2(0x000011, 0.000008);

    // Enhanced lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.15);
    this.scene.add(ambientLight);

    // Add directional light for better planet illumination
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    this.directionalLight.position.set(100, 100, 100);
    this.directionalLight.castShadow = true;
    this.directionalLight.shadow.mapSize.width = 2048;
    this.directionalLight.shadow.mapSize.height = 2048;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 1000;
    this.directionalLight.shadow.camera.left = -200;
    this.directionalLight.shadow.camera.right = 200;
    this.directionalLight.shadow.camera.top = 200;
    this.directionalLight.shadow.camera.bottom = -200;
    this.scene.add(this.directionalLight);

    // Initialize minimap
    this.initMinimap();

    // Initialize audio system
    this.initAudio();
  }

  createUniverse() {
    console.log("Creating universe...");

    // Create background star field
    this.createStarField();

    // Create galaxies
    this.createGalaxies();

    // Create nebulae
    this.createNebulae();

    // Create our solar system
    this.createSolarSystem();

    // Create additional star systems
    this.createAdditionalStarSystems();

    // Create comets and asteroids
    this.createCometsAndAsteroids();

    console.log("Universe created!");
  }

  createStarField() {
    const starData = ProceduralUtils.generateStarField(100000, 80000);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(starData.positions, 3)
    );
    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(starData.colors, 3)
    );
    geometry.setAttribute("size", new THREE.BufferAttribute(starData.sizes, 1));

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
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    float twinkle = sin(time + position.x * 0.01) * 0.5 + 1.0;
                    gl_PointSize = size * twinkle * (300.0 / -mvPosition.z);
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

    this.starField = new THREE.Points(geometry, material);
    this.scene.add(this.starField);
  }

  createGalaxies() {
    // Milky Way Galaxy (our galaxy)
    const milkyWay = new Galaxy(
      "Milky Way",
      new THREE.Vector3(0, 0, 0),
      5000,
      "spiral"
    );
    this.galaxies.push(milkyWay);
    this.scene.add(milkyWay.mesh);

    // Andromeda Galaxy
    const andromeda = new Galaxy(
      "Andromeda",
      new THREE.Vector3(15000, 2000, 8000),
      6000,
      "spiral"
    );
    this.galaxies.push(andromeda);
    this.scene.add(andromeda.mesh);

    // Some elliptical galaxies
    for (let i = 0; i < 5; i++) {
      const position = new THREE.Vector3(
        (Math.random() - 0.5) * 50000,
        (Math.random() - 0.5) * 10000,
        (Math.random() - 0.5) * 50000
      );
      const galaxy = new Galaxy(
        `Galaxy-${i}`,
        position,
        2000 + Math.random() * 3000,
        "elliptical"
      );
      this.galaxies.push(galaxy);
      this.scene.add(galaxy.mesh);
    }
  }

  createNebulae() {
    const nebulaTypes = ["emission", "reflection", "planetary"];

    for (let i = 0; i < 15; i++) {
      const position = new THREE.Vector3(
        (Math.random() - 0.5) * 20000,
        (Math.random() - 0.5) * 5000,
        (Math.random() - 0.5) * 20000
      );
      const type = nebulaTypes[Math.floor(Math.random() * nebulaTypes.length)];
      const nebula = new Nebula(
        `Nebula-${i}`,
        position,
        500 + Math.random() * 1000,
        type
      );
      this.nebulae.push(nebula);
      this.scene.add(nebula.mesh);
    }
  }

  createSolarSystem() {
    // Create the Sun
    const sun = new Star("Sun", new THREE.Vector3(0, 0, 0), 10, 5778);
    this.stars.push(sun);
    this.scene.add(sun.mesh);
    this.scene.add(sun.corona);
    this.scene.add(sun.light);

    // Create planets
    const planetData = [
      { name: "Mercury", distance: 25, radius: 1, type: "rocky", moons: [] },
      { name: "Venus", distance: 35, radius: 1.5, type: "rocky", moons: [] },
      {
        name: "Earth",
        distance: 50,
        radius: 2,
        type: "earth",
        moons: [{ name: "Moon", distance: 5, radius: 0.5 }],
      },
      {
        name: "Mars",
        distance: 70,
        radius: 1.2,
        type: "mars",
        moons: [
          { name: "Phobos", distance: 3, radius: 0.2 },
          { name: "Deimos", distance: 5, radius: 0.15 },
        ],
      },
      {
        name: "Jupiter",
        distance: 120,
        radius: 8,
        type: "gas",
        moons: [
          { name: "Io", distance: 12, radius: 0.8 },
          { name: "Europa", distance: 15, radius: 0.7 },
          { name: "Ganymede", distance: 20, radius: 1.2 },
          { name: "Callisto", distance: 25, radius: 1.0 },
        ],
      },
      {
        name: "Saturn",
        distance: 180,
        radius: 7,
        type: "gas",
        moons: [
          { name: "Titan", distance: 15, radius: 1.0 },
          { name: "Enceladus", distance: 10, radius: 0.4 },
        ],
      },
      { name: "Uranus", distance: 240, radius: 4, type: "gas", moons: [] },
      {
        name: "Neptune",
        distance: 300,
        radius: 4,
        type: "gas",
        moons: [{ name: "Triton", distance: 8, radius: 0.6 }],
      },
    ];

    planetData.forEach((data, index) => {
      const angle = (index / planetData.length) * Math.PI * 2;
      const position = new THREE.Vector3(
        Math.cos(angle) * data.distance,
        0,
        Math.sin(angle) * data.distance
      );

      const planet = new Planet(data.name, position, data.radius, data.type);
      planet.orbitalData = {
        center: sun.position,
        distance: data.distance,
        speed: 0.01 / Math.sqrt(data.distance), // Realistic orbital speeds
        angle: angle,
      };

      this.planets.push(planet);
      this.scene.add(planet.mesh);

      if (planet.atmosphere) {
        this.scene.add(planet.atmosphere);
      }

      if (planet.clouds) {
        this.scene.add(planet.clouds);
      }

      if (planet.rings) {
        this.scene.add(planet.rings);
      }

      // Create moons
      data.moons.forEach((moonData) => {
        const moon = new Moon(
          moonData.name,
          planet,
          moonData.distance,
          moonData.radius
        );
        planet.addSatellite(moon);
        this.scene.add(moon.mesh);
      });

      // Add artificial satellites for Earth
      if (data.name === "Earth") {
        for (let i = 0; i < 5; i++) {
          const satellite = new Satellite(
            `Satellite-${i}`,
            planet,
            3 + Math.random() * 2,
            0.05,
            0.1 + Math.random() * 0.1
          );
          planet.addSatellite(satellite);
          this.scene.add(satellite.mesh);
        }
      }
    });
  }

  createAdditionalStarSystems() {
    for (let i = 0; i < 10; i++) {
      const distance = 1000 + Math.random() * 5000;
      const angle = Math.random() * Math.PI * 2;
      const position = new THREE.Vector3(
        Math.cos(angle) * distance,
        (Math.random() - 0.5) * 500,
        Math.sin(angle) * distance
      );

      // Random star type
      const temperature = 3000 + Math.random() * 7000;
      const radius = 5 + Math.random() * 15;
      const star = new Star(`Star-${i}`, position, radius, temperature);

      this.stars.push(star);
      this.scene.add(star.mesh);
      this.scene.add(star.corona);
      this.scene.add(star.light);

      // Add some planets to distant stars
      const planetCount = Math.floor(Math.random() * 5) + 1;
      for (let j = 0; j < planetCount; j++) {
        const planetDistance = 20 + j * 30;
        const planetAngle = Math.random() * Math.PI * 2;
        const planetPos = new THREE.Vector3(
          position.x + Math.cos(planetAngle) * planetDistance,
          position.y,
          position.z + Math.sin(planetAngle) * planetDistance
        );

        const planetTypes = ["rocky", "gas", "mars"];
        const planetType =
          planetTypes[Math.floor(Math.random() * planetTypes.length)];
        const planetRadius = 0.5 + Math.random() * 3;

        const planet = new Planet(
          `${star.name}-${j}`,
          planetPos,
          planetRadius,
          planetType
        );
        planet.orbitalData = {
          center: position,
          distance: planetDistance,
          speed: 0.005 / Math.sqrt(planetDistance),
          angle: planetAngle,
        };

        this.planets.push(planet);
        this.scene.add(planet.mesh);

        if (planet.atmosphere) {
          this.scene.add(planet.atmosphere);
        }

        if (planet.clouds) {
          this.scene.add(planet.clouds);
        }

        if (planet.rings) {
          this.scene.add(planet.rings);
        }
      }
    }
  }

  createCometsAndAsteroids() {
    // Create comets with particle trails
    this.comets = [];
    for (let i = 0; i < 5; i++) {
      const comet = this.createComet();
      this.comets.push(comet);
      this.scene.add(comet.mesh);
      this.scene.add(comet.trail);
    }

    // Create asteroid belt
    this.asteroids = [];
    for (let i = 0; i < 100; i++) {
      const asteroid = this.createAsteroid();
      this.asteroids.push(asteroid);
      this.scene.add(asteroid.mesh);
    }
  }

  createComet() {
    // Comet nucleus
    const nucleus = new THREE.SphereGeometry(0.5, 16, 16);
    const nucleusMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
    const mesh = new THREE.Mesh(nucleus, nucleusMaterial);

    // Random orbital path
    const distance = 200 + Math.random() * 300;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.005 + Math.random() * 0.01;

    mesh.position.set(
      Math.cos(angle) * distance,
      (Math.random() - 0.5) * 50,
      Math.sin(angle) * distance
    );

    // Particle trail
    const trailGeometry = new THREE.BufferGeometry();
    const trailCount = 100;
    const positions = new Float32Array(trailCount * 3);
    const colors = new Float32Array(trailCount * 3);
    const sizes = new Float32Array(trailCount);

    for (let i = 0; i < trailCount; i++) {
      const i3 = i * 3;
      positions[i3] = mesh.position.x;
      positions[i3 + 1] = mesh.position.y;
      positions[i3 + 2] = mesh.position.z;

      const intensity = 1 - i / trailCount;
      colors[i3] = 0.8 + intensity * 0.2; // Cyan-white
      colors[i3 + 1] = 0.9 + intensity * 0.1;
      colors[i3 + 2] = 1.0;

      sizes[i] = intensity * 3;
    }

    trailGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    trailGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    trailGeometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const trailMaterial = new THREE.ShaderMaterial({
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
          float alpha = 0.8 * (1.0 - (dist * 2.0));
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    });

    const trail = new THREE.Points(trailGeometry, trailMaterial);

    return {
      mesh,
      trail,
      distance,
      angle,
      speed,
      trailPositions: [],
    };
  }

  createAsteroid() {
    const size = 0.1 + Math.random() * 0.3;
    const geometry = new THREE.SphereGeometry(size, 8, 8);
    const material = new THREE.MeshLambertMaterial({ color: 0x666666 });
    const mesh = new THREE.Mesh(geometry, material);

    // Position in asteroid belt (between Mars and Jupiter)
    const beltRadius = 90 + Math.random() * 40;
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 10;

    mesh.position.set(
      Math.cos(angle) * beltRadius,
      height,
      Math.sin(angle) * beltRadius
    );

    return {
      mesh,
      angle,
      distance: beltRadius,
      speed: 0.001 + Math.random() * 0.002,
    };
  }

  setupEventListeners() {
    window.addEventListener("resize", () => this.onWindowResize());
    this.renderer.domElement.addEventListener("click", (event) =>
      this.onMouseClick(event)
    );
    this.renderer.domElement.addEventListener("dblclick", (event) =>
      this.onDoubleClick(event)
    );

    // UI Controls
    document.getElementById("target-select").addEventListener("change", (e) => {
      this.focusOnTarget(e.target.value);
    });

    document.getElementById("time-speed").addEventListener("input", (e) => {
      this.settings.timeSpeed = parseInt(e.target.value);
      document.getElementById(
        "speed-value"
      ).textContent = `${this.settings.timeSpeed}x`;
    });

    document.getElementById("toggle-orbits").addEventListener("click", () => {
      this.settings.showOrbits = !this.settings.showOrbits;
      this.toggleOrbits();
    });

    document.getElementById("toggle-names").addEventListener("click", () => {
      this.settings.showNames = !this.settings.showNames;
      this.toggleNames();
    });

    document.getElementById("toggle-nebulae").addEventListener("click", () => {
      this.settings.showNebulae = !this.settings.showNebulae;
      this.toggleNebulae();
    });

    document.getElementById("toggle-stars").addEventListener("click", () => {
      this.settings.showStars = !this.settings.showStars;
      this.toggleStars();
    });

    document.getElementById("reset-view").addEventListener("click", () => {
      this.resetView();
    });

    document.getElementById("random-tour").addEventListener("click", () => {
      this.startRandomTour();
    });
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  onMouseClick(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const intersectableObjects = [];
    this.planets.forEach((planet) => {
      if (planet.mesh) intersectableObjects.push(planet.mesh);
    });
    this.stars.forEach((star) => {
      if (star.mesh) intersectableObjects.push(star.mesh);
    });

    const intersects = this.raycaster.intersectObjects(intersectableObjects);

    if (intersects.length > 0) {
      const clickedObject = intersects[0].object.userData.celestialBody;
      this.displayObjectInfo(clickedObject);
    }
  }

  onDoubleClick(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    const intersectableObjects = [];
    this.planets.forEach((planet) => {
      if (planet.mesh) intersectableObjects.push(planet.mesh);
    });
    this.stars.forEach((star) => {
      if (star.mesh) intersectableObjects.push(star.mesh);
    });

    const intersects = this.raycaster.intersectObjects(intersectableObjects);

    if (intersects.length > 0) {
      const clickedObject = intersects[0].object.userData.celestialBody;
      this.focusOnObject(clickedObject);
    }
  }

  focusOnTarget(target) {
    switch (target) {
      case "overview":
        this.camera.position.set(0, 200, 500);
        this.controls.target.set(0, 0, 0);
        break;
      case "galaxy":
        this.camera.position.set(0, 1000, 2000);
        this.controls.target.set(0, 0, 0);
        break;
      case "solar-system":
        this.camera.position.set(0, 50, 200);
        this.controls.target.set(0, 0, 0);
        break;
      case "earth":
        const earth = this.planets.find((p) => p.name === "Earth");
        if (earth) this.focusOnObject(earth);
        break;
      case "mars":
        const mars = this.planets.find((p) => p.name === "Mars");
        if (mars) this.focusOnObject(mars);
        break;
      case "jupiter":
        const jupiter = this.planets.find((p) => p.name === "Jupiter");
        if (jupiter) this.focusOnObject(jupiter);
        break;
    }
    this.controls.update();
  }

  focusOnObject(object) {
    const distance = object.radius * 5;
    const targetPos = object.position.clone();
    const cameraPos = targetPos
      .clone()
      .add(new THREE.Vector3(distance, distance, distance));

    // Animate camera movement
    this.animateCamera(cameraPos, targetPos);
    this.displayObjectInfo(object);
  }

  animateCamera(newPosition, newTarget) {
    const startPos = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    const duration = 2000; // 2 seconds
    const startTime = Date.now();

    const animateStep = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic

      this.camera.position.lerpVectors(startPos, newPosition, easeProgress);
      this.controls.target.lerpVectors(startTarget, newTarget, easeProgress);
      this.controls.update();

      if (progress < 1) {
        requestAnimationFrame(animateStep);
      }
    };

    animateStep();
  }

  displayObjectInfo(object) {
    const nameElement = document.getElementById("object-name");
    const infoElement = document.getElementById("object-info");

    nameElement.textContent = object.name;

    let info = `<p><strong>Type:</strong> ${object.type}</p>`;
    info += `<p><strong>Radius:</strong> ${object.radius.toFixed(2)} units</p>`;

    if (object.type === "planet") {
      info += `<p><strong>Planet Type:</strong> ${object.planetType}</p>`;
      info += `<p><strong>Satellites:</strong> ${object.satellites.length}</p>`;
      if (object.hasRings) {
        info += `<p><strong>Has Rings:</strong> Yes</p>`;
      }
    } else if (object.type === "star") {
      info += `<p><strong>Temperature:</strong> ${object.temperature}K</p>`;
      info += `<p><strong>Luminosity:</strong> ${object.luminosity.toFixed(
        2
      )}</p>`;
    }

    infoElement.innerHTML = info;
  }

  toggleOrbits() {
    // Implementation for orbit visualization
    console.log("Toggle orbits:", this.settings.showOrbits);
  }

  toggleNames() {
    // Implementation for name labels
    console.log("Toggle names:", this.settings.showNames);
  }

  toggleNebulae() {
    this.nebulae.forEach((nebula) => {
      nebula.mesh.visible = this.settings.showNebulae;
    });
  }

  toggleStars() {
    if (this.starField) {
      this.starField.visible = this.settings.showStars;
    }
  }

  resetView() {
    this.camera.position.set(0, 50, 200);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  startRandomTour() {
    const objects = [...this.planets, ...this.stars.slice(0, 3)]; // Include first few stars
    if (objects.length > 0) {
      const randomObject = objects[Math.floor(Math.random() * objects.length)];
      this.focusOnObject(randomObject);
    }
  }

  update() {
    const deltaTime = this.clock.getDelta() * this.settings.timeSpeed;

    // Update star field
    if (this.starField && this.starField.material.uniforms) {
      this.starField.material.uniforms.time.value += deltaTime;
    }

    // Update galaxies
    this.galaxies.forEach((galaxy) => galaxy.update(deltaTime));

    // Update nebulae
    this.nebulae.forEach((nebula) => nebula.update(deltaTime));

    // Update stars
    this.stars.forEach((star) => star.update(deltaTime));

    // Update comets and their trails
    if (this.comets) {
      this.comets.forEach((comet) => {
        comet.angle += comet.speed * deltaTime;
        const newX = Math.cos(comet.angle) * comet.distance;
        const newZ = Math.sin(comet.angle) * comet.distance;
        comet.mesh.position.set(newX, comet.mesh.position.y, newZ);

        // Update trail
        const positions = comet.trail.geometry.attributes.position.array;
        for (let i = positions.length - 3; i >= 3; i -= 3) {
          positions[i] = positions[i - 3];
          positions[i + 1] = positions[i - 2];
          positions[i + 2] = positions[i - 1];
        }
        positions[0] = newX;
        positions[1] = comet.mesh.position.y;
        positions[2] = newZ;
        comet.trail.geometry.attributes.position.needsUpdate = true;
      });
    }

    // Update asteroids
    if (this.asteroids) {
      this.asteroids.forEach((asteroid) => {
        asteroid.angle += asteroid.speed * deltaTime;
        asteroid.mesh.position.x = Math.cos(asteroid.angle) * asteroid.distance;
        asteroid.mesh.position.z = Math.sin(asteroid.angle) * asteroid.distance;
        asteroid.mesh.rotation.x += deltaTime * 0.5;
        asteroid.mesh.rotation.y += deltaTime * 0.3;
      });
    }

    // Update planets and their orbital motion
    this.planets.forEach((planet) => {
      planet.update(deltaTime);

      // Update orbital position
      if (planet.orbitalData) {
        planet.orbitalData.angle += planet.orbitalData.speed * deltaTime;
        const newX =
          planet.orbitalData.center.x +
          Math.cos(planet.orbitalData.angle) * planet.orbitalData.distance;
        const newZ =
          planet.orbitalData.center.z +
          Math.sin(planet.orbitalData.angle) * planet.orbitalData.distance;

        planet.position.set(newX, planet.orbitalData.center.y, newZ);
        planet.mesh.position.copy(planet.position);

        if (planet.atmosphere) {
          planet.atmosphere.position.copy(planet.position);
          // Animate atmosphere
          if (planet.atmosphere.material.uniforms) {
            planet.atmosphere.material.uniforms.time.value += deltaTime;
          }
        }

        if (planet.clouds) {
          planet.clouds.position.copy(planet.position);
          // Slowly rotate clouds
          planet.clouds.rotation.y += deltaTime * 0.2;
        }

        if (planet.rings) {
          planet.rings.position.copy(planet.position);
          // Animate rings
          planet.rings.children.forEach((ring, index) => {
            if (ring.material.uniforms) {
              ring.material.uniforms.time.value += deltaTime;
            }
            ring.rotation.z += deltaTime * 0.1 * (1 + index * 0.2);
          });
        }
      }
    });

    this.controls.update();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.update();

    // Use post-processing composer instead of direct rendering
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }

    this.updateMinimap();
  }

  initMinimap() {
    const minimapCanvas = document.getElementById("minimap-canvas");
    if (minimapCanvas) {
      this.minimapCtx = minimapCanvas.getContext("2d");
      this.minimapCtx.fillStyle = "rgba(0, 20, 40, 0.8)";
      this.minimapCtx.fillRect(0, 0, 200, 150);
    }
  }

  updateMinimap() {
    if (!this.minimapCtx) return;

    // Clear minimap
    this.minimapCtx.fillStyle = "rgba(0, 20, 40, 0.8)";
    this.minimapCtx.fillRect(0, 0, 200, 150);

    // Draw camera position and nearby objects
    const cameraPos = this.camera.position;
    const scale = 0.02;
    const centerX = 100;
    const centerY = 75;

    // Draw camera position
    this.minimapCtx.fillStyle = "#00f5ff";
    this.minimapCtx.beginPath();
    this.minimapCtx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    this.minimapCtx.fill();

    // Draw nearby planets
    this.planets.forEach((planet) => {
      const distance = cameraPos.distanceTo(planet.position);
      if (distance < 1000) {
        // Only show nearby objects
        const x = centerX + (planet.position.x - cameraPos.x) * scale;
        const y = centerY + (planet.position.z - cameraPos.z) * scale;

        this.minimapCtx.fillStyle =
          planet.planetType === "earth"
            ? "#4CAF50"
            : planet.planetType === "mars"
            ? "#FF5722"
            : planet.planetType === "gas"
            ? "#9C27B0"
            : "#FFC107";
        this.minimapCtx.beginPath();
        this.minimapCtx.arc(
          x,
          y,
          Math.max(1, planet.radius * 0.5),
          0,
          Math.PI * 2
        );
        this.minimapCtx.fill();
      }
    });
  }

  initAudio() {
    // Create audio context for ambient sounds
    try {
      this.audioContext = new (window.AudioContext ||
        window.webkitAudioContext)();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = 0.1; // Low volume ambient

      // Create ambient space sound
      this.createAmbientSound();
    } catch (e) {
      console.log("Audio not supported:", e);
    }
  }

  createAmbientSound() {
    if (!this.audioContext) return;

    // Create a subtle ambient drone
    const oscillator = this.audioContext.createOscillator();
    const filter = this.audioContext.createBiquadFilter();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(40, this.audioContext.currentTime); // Deep bass

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(200, this.audioContext.currentTime);

    oscillator.connect(filter);
    filter.connect(this.gainNode);

    oscillator.start();

    // Add some variation
    setInterval(() => {
      if (this.audioContext && oscillator.frequency) {
        const freq = 35 + Math.random() * 10;
        oscillator.frequency.setValueAtTime(
          freq,
          this.audioContext.currentTime
        );
      }
    }, 5000);
  }
}
