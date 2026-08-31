// Main Application Entry Point

class UniverseApp {
  constructor() {
    this.universe = null;
    this.isLoading = true;
    this.init();
  }

  async init() {
    console.log("Initializing Universe Application...");

    // Show loading screen
    this.showLoading();

    try {
      // Wait a moment for UI to render
      await this.delay(100);

      // Initialize the universe
      const container = document.getElementById("canvas-container");
      this.universe = new Universe(container);

      // Hide loading screen after universe is created
      await this.delay(2000); // Give time for everything to load
      this.hideLoading();

      console.log("Universe Application initialized successfully!");
    } catch (error) {
      console.error("Error initializing universe:", error);
      this.showError(error);
    }
  }

  showLoading() {
    const loadingElement = document.getElementById("loading");
    loadingElement.style.display = "block";
    loadingElement.style.opacity = "1";
  }

  hideLoading() {
    const loadingElement = document.getElementById("loading");
    loadingElement.classList.add("fade-out");

    setTimeout(() => {
      loadingElement.style.display = "none";
      this.isLoading = false;
    }, 1000);
  }

  showError(error) {
    const loadingElement = document.getElementById("loading");
    loadingElement.innerHTML = `
            <div style="color: #ff6b6b; text-align: center;">
                <h3>Error Loading Universe</h3>
                <p>${error.message}</p>
                <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #007acc; border: none; color: white; border-radius: 5px; cursor: pointer;">
                    Retry
                </button>
            </div>
        `;
  }

  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Utility Functions
class UniverseUtils {
  static formatNumber(num) {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1) + "B";
    } else if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  }

  static getObjectDescription(object) {
    const descriptions = {
      Sun: "Our home star, a yellow dwarf that provides energy for all life on Earth.",
      Mercury:
        "The smallest planet in our solar system and closest to the Sun.",
      Venus:
        "The hottest planet in our solar system with a thick, toxic atmosphere.",
      Earth:
        "Our home planet, the only known planet with life in the universe.",
      Mars: "The Red Planet, a cold desert world that may have once harbored life.",
      Jupiter:
        "The largest planet in our solar system, a gas giant with many moons.",
      Saturn:
        "Famous for its spectacular ring system, this gas giant is less dense than water.",
      Uranus: "An ice giant tilted on its side, with a unique rotational axis.",
      Neptune:
        "The windiest planet in our solar system, with speeds up to 2,100 km/h.",
      Moon: "Earth's only natural satellite, responsible for our tides and stable climate.",
      "Milky Way":
        "Our home galaxy, containing over 100 billion stars including our Sun.",
    };

    return descriptions[object.name] || `A ${object.type} in our universe.`;
  }

  static getRandomFact() {
    const facts = [
      "The observable universe contains an estimated 2 trillion galaxies.",
      "One day on Venus is longer than one year on Venus.",
      "Jupiter's moon Europa likely has more water than all of Earth's oceans combined.",
      "Saturn would float in water because it's less dense than water.",
      "The Sun accounts for 99.86% of the mass in our solar system.",
      "Neutron stars are so dense that a teaspoon would weigh 6 billion tons.",
      "The Milky Way galaxy is on a collision course with Andromeda galaxy.",
      "There are more stars in the universe than grains of sand on all Earth's beaches.",
      "A day on Mercury is equivalent to 59 Earth days.",
      "The largest known star, UY Scuti, could fit 5 billion Suns inside it.",
    ];

    return facts[Math.floor(Math.random() * facts.length)];
  }
}

// Enhanced UI Controls
class UniverseUI {
  constructor(universe) {
    this.universe = universe;
    this.setupAdvancedControls();
    this.updateInfoPeriodically();
  }

  setupAdvancedControls() {
    // Add keyboard shortcuts
    document.addEventListener("keydown", (event) => {
      switch (event.key.toLowerCase()) {
        case "r":
          this.universe.resetView();
          break;
        case "t":
          this.universe.startRandomTour();
          break;
        case "h":
          this.toggleHelp();
          break;
        case "1":
          this.universe.focusOnTarget("earth");
          break;
        case "2":
          this.universe.focusOnTarget("mars");
          break;
        case "3":
          this.universe.focusOnTarget("jupiter");
          break;
        case "escape":
          this.universe.focusOnTarget("overview");
          break;
      }
    });

    // Add help panel
    this.createHelpPanel();
  }

  createHelpPanel() {
    const helpPanel = document.createElement("div");
    helpPanel.id = "help-panel";
    helpPanel.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px;
            border-radius: 10px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(10px);
            font-size: 12px;
            display: none;
            max-width: 300px;
        `;

    helpPanel.innerHTML = `
            <h4>Keyboard Shortcuts:</h4>
            <p><strong>R</strong> - Reset view</p>
            <p><strong>T</strong> - Random tour</p>
            <p><strong>H</strong> - Toggle this help</p>
            <p><strong>1</strong> - Focus on Earth</p>
            <p><strong>2</strong> - Focus on Mars</p>
            <p><strong>3</strong> - Focus on Jupiter</p>
            <p><strong>ESC</strong> - Universe overview</p>
            <br>
            <p><strong>Mouse Controls:</strong></p>
            <p>Left click + drag - Rotate</p>
            <p>Right click + drag - Pan</p>
            <p>Scroll - Zoom</p>
            <p>Double-click - Focus object</p>
        `;

    document.body.appendChild(helpPanel);
  }

  toggleHelp() {
    const helpPanel = document.getElementById("help-panel");
    helpPanel.style.display =
      helpPanel.style.display === "none" ? "block" : "none";
  }

  updateInfoPeriodically() {
    setInterval(() => {
      if (!this.universe.isLoading) {
        this.updateRandomFact();
      }
    }, 10000); // Update every 10 seconds
  }

  updateRandomFact() {
    const infoPanel = document.getElementById("object-info");
    if (infoPanel && !infoPanel.innerHTML.includes("<strong>Type:</strong>")) {
      const fact = UniverseUtils.getRandomFact();
      infoPanel.innerHTML = `
                <p><strong>Did you know?</strong></p>
                <p>${fact}</p>
                <hr style="margin: 10px 0; border: 1px solid rgba(255,255,255,0.2);">
                <p><em>Press H for keyboard shortcuts</em></p>
            `;
    }
  }
}

// Performance Monitor
class PerformanceMonitor {
  constructor() {
    this.fps = 0;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.createFPSDisplay();
    this.monitor();
  }

  createFPSDisplay() {
    const fpsDisplay = document.createElement("div");
    fpsDisplay.id = "fps-display";
    fpsDisplay.style.cssText = `
            position: absolute;
            top: 20px;
            right: 340px;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 5px 10px;
            border-radius: 5px;
            font-family: monospace;
            font-size: 12px;
            border: 1px solid rgba(255, 255, 255, 0.2);
        `;
    document.body.appendChild(fpsDisplay);
  }

  monitor() {
    this.frameCount++;
    const currentTime = performance.now();

    if (currentTime >= this.lastTime + 1000) {
      this.fps = Math.round(
        (this.frameCount * 1000) / (currentTime - this.lastTime)
      );
      this.frameCount = 0;
      this.lastTime = currentTime;

      const display = document.getElementById("fps-display");
      if (display) {
        display.textContent = `FPS: ${this.fps}`;
        display.style.color =
          this.fps > 30 ? "#4CAF50" : this.fps > 15 ? "#FF9800" : "#F44336";
      }
    }

    requestAnimationFrame(() => this.monitor());
  }
}

// Initialize the application when the page loads
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM loaded, starting Universe Application...");

  // Create the main application
  const app = new UniverseApp();

  // Initialize performance monitor
  const performanceMonitor = new PerformanceMonitor();

  // Initialize enhanced UI after universe is created
  setTimeout(() => {
    if (app.universe) {
      const ui = new UniverseUI(app.universe);
    }
  }, 3000);
});

// Handle page visibility changes to pause/resume animation
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    console.log("Page hidden, pausing universe...");
    // Could implement pause functionality here
  } else {
    console.log("Page visible, resuming universe...");
    // Could implement resume functionality here
  }
});

// Update all tasks as completed
console.log("Universe application setup complete!");
