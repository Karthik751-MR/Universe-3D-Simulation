# Universe 3D Simulation 🌌

> **Explore a procedural universe directly in your browser.**

Universe 3D Simulation is an interactive browser-based space explorer built with vanilla JavaScript and HTML5 Canvas. It combines procedural celestial content, orbital motion, camera navigation, and a real-time control interface into an immersive visualization.

<div align="center">

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Canvas](https://img.shields.io/badge/HTML5-Canvas-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Simulation](https://img.shields.io/badge/Interactive-Simulation-8B5CF6)](#features)

</div>

## 🌠 What Is It?

Instead of a static space illustration, Universe turns the browser into an interactive exploration environment. Users can navigate the scene, focus celestial objects, change simulation speed, and toggle visual layers.

## ✨ Features

- 🪐 Procedural celestial content
- 🌌 Space/nebula visual effects
- 🛰️ Orbital motion and simulation controls
- 🖱️ Interactive camera rotation, panning, and zooming
- 🎯 Object targeting and focus
- 🧭 Minimap and navigation compass
- 🚀 Adjustable simulation speed
- 🔭 Random exploration/tour mode
- 👁️ Toggleable orbit paths, labels, stars, and nebulae
- 🖥️ Full-screen canvas experience

## 🧠 Simulation Pipeline

```text
Procedural Generation
        ↓
Celestial Objects
        ↓
Orbital / Motion Update
        ↓
Camera Transformation
        ↓
Canvas Rendering
        ↓
Interactive Controls
        ↺
```

## 🎮 Controls

| Input | Action |
| --- | --- |
| Left drag | Rotate camera |
| Right drag | Pan camera |
| Scroll | Zoom |
| Double click | Focus an object |

## 🛠️ Tech Stack

| Area | Technology |
| --- | --- |
| Language | Vanilla JavaScript (ES6+) |
| Rendering | HTML5 Canvas |
| Interaction | Browser pointer/mouse APIs |
| Generation | Procedural techniques |
| Runtime | Modern browser |

## 📁 Project Structure

```text
Universe-3D-Simulation/
├── index.html           # Application + visualization
├── .gitignore
└── README.md
```

## 🚀 Getting Started

```bash
git clone https://github.com/Karthik751-MR/Universe-3D-Simulation.git
cd Universe-3D-Simulation
```

Open `index.html` in a modern browser.

## ⚡ Performance Notes

Canvas rendering is performed in the browser, so visual complexity and frame rate depend on the device and browser GPU capabilities. For smoother exploration, use a modern desktop browser and avoid excessive background applications.

## 🧪 Test Checklist

- Camera rotation
- Camera panning
- Zoom limits
- Object focusing
- Simulation speed changes
- Toggle controls
- Random tour behavior
- Window resizing
- Different screen sizes

## 🗺️ Roadmap

- [ ] WebGL renderer
- [ ] More realistic orbital physics
- [ ] Planet surface generation
- [ ] Time acceleration controls
- [ ] Save/load generated universes
- [ ] Touch gestures
- [ ] WebGPU experimentation

## 👤 Author

**Karthik Raj M R** — [@Karthik751-MR](https://github.com/Karthik751-MR)

⭐ If you enjoy interactive browser experiments, consider starring the project.