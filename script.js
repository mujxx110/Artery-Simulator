const slider = document.getElementById("exercise-slider");
const activityLabel = document.getElementById("activity-label");
const inflammationScoreEl = document.getElementById("inflammation-score");
const lumenSizeEl = document.getElementById("lumen-size");
const flowNote = document.getElementById("flow-note");

const arteryCenterline = document.getElementById("artery-centerline");
const arteryWall = document.getElementById("artery-wall");
const arteryHighlight = document.getElementById("artery-highlight");
const arteryLumen = document.getElementById("artery-lumen");
const arteryLumenCore = document.getElementById("artery-lumen-core");
const arteryCellsGroup = document.getElementById("artery-cells");
const moodEmojiEl = document.getElementById("mood-emoji");
const moodCaptionEl = document.getElementById("mood-caption");
const emojiMouthPath = document.getElementById("emoji-mouth");

const wallStops = document.querySelectorAll("#wall-gradient stop");
const highlightStops = document.querySelectorAll("#wall-highlight stop");
const lumenStops = document.querySelectorAll("#lumen-gradient stop");
const lumenCoreStops = document.querySelectorAll("#lumen-core stop");
const sceneStops = document.querySelectorAll("#scene-bg stop");
const rbcGradientStops = document.querySelectorAll("#rbc-gradient stop");

const svgNamespace = "http://www.w3.org/2000/svg";

const config = {
  targetExercise: 150,
  maxExercise: 300,
  healthyLumenWidth: 72,
  lumenReduction: 40,
  wallBaseWidth: 102,
  highlightBaseWidth: 78,
  coreBaseWidth: 58,
  coreMinWidth: 24
};

const flowConfig = {
  arteryCellCount: 26,
  baseSpeed: 48,
  minSpeedFactor: 0.25,
  speedRange: 2.6,
  jitterScale: 6,
  radialRange: 14,
  flattenMax: 0.92
};

const arteryLength = arteryCenterline.getTotalLength();
const arteryCells = createArteryCells(flowConfig.arteryCellCount);

const flowState = {
  speedFactor: 1,
  channelRadius: config.healthyLumenWidth / 2,
  flatten: 1,
  severity: 0
};

let lastFrame = null;

slider.addEventListener("input", () => {
  updateVisualization(Number(slider.value));
});

updateVisualization(Number(slider.value));
requestAnimationFrame(tick);

function updateVisualization(exerciseMinutes) {
  const deficit = Math.max(0, config.targetExercise - exerciseMinutes);
  const baseSeverity = Math.pow(deficit / config.targetExercise, 0.9);
  const bonus =
    Math.max(0, exerciseMinutes - config.targetExercise) /
    (config.maxExercise - config.targetExercise || 1);
  const severity = clamp(baseSeverity - bonus * 0.4, 0, 1);

  const inflammationScore = 0.18 + severity * 0.82;
  inflammationScoreEl.textContent = inflammationScore.toFixed(2);

  const activityState = describeActivityLevel(exerciseMinutes);
  activityLabel.textContent = activityState;

  updateSceneColors(severity);
  updateNarrative(severity, activityState);
  updateArteryGeometry(severity);
  updateMood(severity, activityState);

  flowState.speedFactor =
    flowConfig.minSpeedFactor + (1 - severity) * flowConfig.speedRange;
  flowState.channelRadius = Math.max(
    8,
    (config.healthyLumenWidth - severity * config.lumenReduction) / 2 - 6
  );
  flowState.flatten = clamp(
    0.52 + (1 - severity) * (flowConfig.flattenMax - 0.52),
    0.48,
    flowConfig.flattenMax
  );
  flowState.severity = severity;
}

function describeActivityLevel(exerciseMinutes) {
  if (exerciseMinutes >= 220) return "Well above guideline";
  if (exerciseMinutes >= config.targetExercise) return "Meets guideline";
  if (exerciseMinutes >= 90) return "Below target";
  if (exerciseMinutes >= 30) return "Low activity";
  return "Sedentary risk";
}

function updateSceneColors(severity) {
  const wallPalette = [
    `hsl(${14 - severity * 6}, 62%, ${36 - severity * 6}%)`,
    `hsl(${18 - severity * 8}, 70%, ${45 - severity * 4}%)`,
    `hsl(${24 - severity * 6}, 75%, ${52 - severity * 2}%)`,
    `hsl(${12 - severity * 6}, 62%, ${38 - severity * 5}%)`
  ];
  wallStops.forEach((stop, idx) =>
    stop.setAttribute("stop-color", wallPalette[idx])
  );

  const highlightPalette = [
    { color: "#ffd1b3", opacity: 0.35 + severity * 0.12 },
    { color: "#ffe1ce", opacity: 0.58 + severity * 0.16 },
    { color: "#ffffff", opacity: 0.05 + severity * 0.05 }
  ];
  highlightStops.forEach((stop, idx) => {
    stop.setAttribute("stop-color", highlightPalette[idx].color);
    stop.setAttribute("stop-opacity", clamp(highlightPalette[idx].opacity, 0, 1).toFixed(2));
  });

  const lumenPalette = [
    `hsl(${4 - severity * 5}, 100%, ${70 - severity * 12}%)`,
    `hsl(${0 - severity * 5}, 95%, ${54 - severity * 11}%)`,
    `hsl(${352 - severity * 4}, 90%, ${42 - severity * 8}%)`
  ];
  lumenStops.forEach((stop, idx) =>
    stop.setAttribute("stop-color", lumenPalette[idx])
  );

  const lumenCorePalette = [
    { color: "#ffe3e3", opacity: 0.62 - severity * 0.2 },
    { color: "#ffb0b0", opacity: 0.3 - severity * 0.1 },
    { color: "#ff7070", opacity: 0.14 - severity * 0.05 }
  ];
  lumenCoreStops.forEach((stop, idx) => {
    stop.setAttribute("stop-color", lumenCorePalette[idx].color);
    stop.setAttribute("stop-opacity", clamp(lumenCorePalette[idx].opacity, 0.02, 0.8).toFixed(2));
  });

  const backgroundPalette = [
    `hsl(${214 - severity * 10}, 66%, ${28 - severity * 6}%)`,
    `hsl(${212 - severity * 8}, 60%, ${40 - severity * 8}%)`,
    `hsl(${25 + severity * 6}, 68%, ${86 - severity * 6}%)`
  ];
  sceneStops.forEach((stop, idx) =>
    stop.setAttribute("stop-color", backgroundPalette[idx])
  );

  const rbcPalette = [
    `hsl(${4 - severity * 4}, 100%, ${87 - severity * 12}%)`,
    `hsl(${0 - severity * 4}, 88%, ${60 - severity * 10}%)`,
    `hsl(${356 - severity * 5}, 74%, ${30 - severity * 5}%)`
  ];
  rbcGradientStops.forEach((stop, idx) =>
    stop.setAttribute("stop-color", rbcPalette[idx])
  );
}

function updateNarrative(severity, activityState) {
  if (severity < 0.2) {
    flowNote.textContent =
      "Sustained movement keeps the endothelium smooth—cells glide in tight lanes while the wall pulses gently.";
  } else if (severity < 0.55) {
    flowNote.textContent =
      "Inflammatory plaque swells under the fibrous cap, pushing into the stream so blood cells bunch and scrape the surface.";
  } else {
    flowNote.textContent =
      "A vulnerable plaque balloons inward, leaving only a thin, turbulent channel where cells tumble and risk clotting.";
  }

  if (activityState === "Well above guideline") {
    flowNote.textContent += " This artery reflects an active routine protecting vascular resilience.";
  } else if (activityState === "Sedentary risk") {
    flowNote.textContent += " Without exercise, the plaque destabilises and starves the downstream tissue.";
  }
}

function updateArteryGeometry(severity) {
  const lumenWidth = clamp(
    config.healthyLumenWidth - severity * config.lumenReduction,
    config.coreMinWidth,
    config.healthyLumenWidth
  );
  const coreWidth = clamp(lumenWidth - 14, config.coreMinWidth, config.healthyLumenWidth);
  const highlightWidth = clamp(config.highlightBaseWidth - severity * 10, 48, config.highlightBaseWidth);
  const wallWidth = clamp(config.wallBaseWidth + severity * 10, config.wallBaseWidth, 128);

  arteryWall.setAttribute("stroke-width", wallWidth.toFixed(2));
  arteryHighlight.setAttribute("stroke-width", highlightWidth.toFixed(2));
  arteryLumen.setAttribute("stroke-width", lumenWidth.toFixed(2));
  arteryLumenCore.setAttribute("stroke-width", coreWidth.toFixed(2));

  arteryHighlight.style.opacity = (0.82 + (1 - severity) * 0.1).toFixed(2);
  arteryLumen.style.opacity = (0.86 + (1 - severity) * 0.12).toFixed(2);
  arteryLumenCore.style.opacity = (0.62 + (1 - severity) * 0.22).toFixed(2);

  const lumenPercent = clamp(Math.round((lumenWidth / config.healthyLumenWidth) * 100), 16, 100);
  lumenSizeEl.textContent = `${lumenPercent}%`;
}

function createArteryCells(count) {
  const cells = [];
  for (let i = 0; i < count; i++) {
    const rx = 11 + Math.random() * 3.2;
    const ry = rx * 0.58;
    const node = document.createElementNS(svgNamespace, "ellipse");
    node.setAttribute("rx", rx.toFixed(2));
    node.setAttribute("ry", ry.toFixed(2));
    arteryCellsGroup.appendChild(node);

    cells.push({
      node,
      arcLength: Math.random() * arteryLength,
      speed: flowConfig.baseSpeed * (0.6 + Math.random() * 0.9),
      radialOffset: (Math.random() - 0.5) * flowConfig.radialRange,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.6 + Math.random() * 0.8,
      baseRx: rx,
      baseRy: ry
    });
  }
  return cells;
}

function tick(timestamp) {
  if (!lastFrame) {
    lastFrame = timestamp;
  }
  const delta = (timestamp - lastFrame) / 1000;
  lastFrame = timestamp;

  animateArteryCells(delta, timestamp);

  requestAnimationFrame(tick);
}

function animateArteryCells(delta, time) {
  arteryCells.forEach((cell) => {
    cell.arcLength += delta * cell.speed * flowState.speedFactor;
    if (cell.arcLength > arteryLength) {
      cell.arcLength -= arteryLength;
    }

    const point = arteryCenterline.getPointAtLength(cell.arcLength);
    const ahead = arteryCenterline.getPointAtLength(
      Math.min(arteryLength, cell.arcLength + 1)
    );
    const tangentX = ahead.x - point.x;
    const tangentY = ahead.y - point.y;

    let normalX = -tangentY;
    let normalY = tangentX;
    const normalMag = Math.hypot(normalX, normalY) || 1;
    normalX /= normalMag;
    normalY /= normalMag;

    const wobble =
      Math.sin(time * 0.0015 * cell.wobbleSpeed + cell.wobblePhase) *
      flowState.severity *
      flowConfig.jitterScale;
    const radial = clamp(
      cell.radialOffset * (0.65 + (1 - flowState.severity) * 0.5) + wobble,
      -flowState.channelRadius,
      flowState.channelRadius
    );
    const cx = point.x + normalX * radial;
    const cy = point.y + normalY * radial;

    const angle = (Math.atan2(tangentY, tangentX) * 180) / Math.PI;
    cell.node.setAttribute("cx", cx.toFixed(2));
    cell.node.setAttribute("cy", cy.toFixed(2));
    cell.node.setAttribute("transform", `rotate(${angle.toFixed(2)}, ${cx.toFixed(2)}, ${cy.toFixed(2)})`);
    cell.node.setAttribute("rx", cell.baseRx.toFixed(2));
    const ry = Math.max(3, cell.baseRy * flowState.flatten);
    cell.node.setAttribute("ry", ry.toFixed(2));
    cell.node.style.opacity = (0.75 + (1 - flowState.severity) * 0.2).toFixed(2);
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateMood(severity, activityState) {
  moodEmojiEl.classList.remove("is-happy", "is-tense", "is-critical");

  if (severity < 0.2) {
    emojiMouthPath.setAttribute("d", "M34 72 C 48 92 72 92 86 72");
    moodEmojiEl.classList.add("is-happy");
    moodCaptionEl.textContent = "Plenty of movement keeps the artery bright and upbeat.";
  } else if (severity < 0.55) {
    emojiMouthPath.setAttribute("d", "M36 82 C 52 76 68 76 84 82");
    moodEmojiEl.classList.add("is-tense");
    moodCaptionEl.textContent = "Lower activity makes the artery uneasy—keep it energized.";
  } else {
    emojiMouthPath.setAttribute("d", "M34 90 C 52 72 68 72 86 90");
    moodEmojiEl.classList.add("is-critical");
    moodCaptionEl.textContent = "Sedentary habits leave the artery distressed.";
  }

  if (activityState === "Well above guideline" && severity < 0.2) {
    moodCaptionEl.textContent = "High activity keeps the artery beaming with resilience.";
  }
}
