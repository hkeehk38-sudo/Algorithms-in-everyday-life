// Colors 
const OLIVE = "#656d4a";       
const FOREST = "#333d29";      
const CORNSILK = "#f5f1e7";    
const CLAY = "#a68a64";        
const COPPER = "#7f4f24";      

const SAMPLES = {
  acyclic: "A: B C\nB: D\nC: D\nD: E\nE:",
  cycle: "A: B\nB: C\nC: D\nD: B E\nE:",
  components: "A: B\nB: C\nC:\nX: Y\nY: Z\nZ: X\nP: Q\nQ:",
};

const input = document.getElementById("graph-input");
const errorBox = document.getElementById("error-box");
const stepText = document.getElementById("step-text");
const cycleResult = document.getElementById("cycle-result");
const stepCounter = document.getElementById("step-counter");
const stateBody = document.getElementById("state-body");
const buttons = {
  prev: document.getElementById("prev-btn"),
  next: document.getElementById("next-btn"),
  play: document.getElementById("play-btn"),
  pause: document.getElementById("pause-btn"),
  reset: document.getElementById("reset-btn"),
};

let cy = null;          
let steps = [];         // steps recorded by the Python backend
let vertices = [];
let result = null;      // full response from the backend
let currentIndex = 0;
let timer = null;

//  Graph drawing 
const graphStyle = [
  { selector: "node", style: {
      label: "data(id)", "text-valign": "center", color: FOREST, "font-weight": "bold",
      "background-color": CORNSILK, "border-width": 3, "border-color": OLIVE,
      width: 40, height: 40,
      "transition-property": "background-color, border-color, border-width, width, height",
      "transition-duration": 280 } },
  { selector: "node.gray", style: { "background-color": CLAY } },
  { selector: "node.black", style: { "background-color": FOREST, color: CORNSILK } },
  { selector: "node.current", style: { "border-color": CLAY, "border-width": 6 } },
  { selector: "node.cycle", style: { "border-color": COPPER, "border-width": 6 } },
  { selector: "edge", style: {
      width: 2, "line-color": OLIVE, "target-arrow-color": OLIVE,
      "target-arrow-shape": "triangle", "curve-style": "bezier",
      "transition-property": "line-color, target-arrow-color, width",
      "transition-duration": 280 } },
  { selector: "edge.current", style: { width: 5, "line-color": CLAY, "target-arrow-color": CLAY } },
  { selector: "edge.back, edge.cycle", style: { width: 5, "line-color": COPPER, "target-arrow-color": COPPER } },
];

function drawGraph() {
  if (cy) cy.destroy();
  const nodes = vertices.map(v => ({ data: { id: v } }));
  const edges = result.edges.map(([u, v]) => ({ data: { id: u + "->" + v, source: u, target: v } }));
  cy = cytoscape({
    container: document.getElementById("cy"),
    elements: [...nodes, ...edges],
    style: graphStyle,
    layout: { name: "circle", padding: 30 },
    userZoomingEnabled: false,
  });
}

// Showing one step 
function showStep(index) {
  currentIndex = index;
  const step = steps[index];

  cy.elements().removeClass("gray black current cycle back");
  for (const [vertex, color] of Object.entries(step.colors)) {
    if (color === "GRAY") cy.getElementById(vertex).addClass("gray");
    if (color === "BLACK") cy.getElementById(vertex).addClass("black");
  }
  if (step.current) cy.getElementById(step.current).addClass("current");
  if (step.edge) {
    const edge = cy.getElementById(step.edge[0] + "->" + step.edge[1]);
    edge.addClass(step.kind === "back" || step.kind === "cycle" ? "back" : "current");
  }
  if (step.cycle) highlightCycle(step.cycle);

  stepText.textContent = step.message;
  if (step.cycle) {
    cycleResult.textContent = "Cycle: " + step.cycle.join(" → ");
    cycleResult.classList.remove("hidden");
  } else {
    cycleResult.classList.add("hidden");
  }
  stepCounter.textContent = "Step " + (index + 1) + " / " + steps.length;
  drawStateTable(step);
  updateButtons();
}

function highlightCycle(cycle) {
  for (let i = 0; i < cycle.length - 1; i++) {
    cy.getElementById(cycle[i]).addClass("cycle");
    cy.getElementById(cycle[i] + "->" + cycle[i + 1]).addClass("cycle");
  }
}

function drawStateTable(step) {
  stateBody.innerHTML = "";
  for (const vertex of vertices) {
    const row = document.createElement("tr");
    if (vertex === step.current) row.className = "current-row";
    const parent = step.parents[vertex];
    // textContent is used so vertex names can never be treated as HTML
    for (const text of [vertex, step.colors[vertex], parent === null ? "None" : parent]) {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    }
    stateBody.appendChild(row);
  }
}

//  Controls 
function updateButtons() {
  const hasSteps = steps.length > 0;
  const playing = timer !== null;
  buttons.prev.disabled = !hasSteps || currentIndex === 0;
  buttons.next.disabled = !hasSteps || currentIndex === steps.length - 1;
  buttons.play.disabled = !hasSteps || playing || currentIndex === steps.length - 1;
  buttons.pause.disabled = !playing;
  buttons.reset.disabled = !hasSteps;
}

function pause() {
  clearInterval(timer);
  timer = null;
  updateButtons();
}

function play() {
  if (timer !== null || currentIndex >= steps.length - 1) return;
  timer = setInterval(() => {
    if (currentIndex >= steps.length - 1) { pause(); return; }
    showStep(currentIndex + 1);
    if (currentIndex >= steps.length - 1) pause();
  }, 1000);
  updateButtons();
}

buttons.next.onclick = () => { pause(); showStep(currentIndex + 1); };
buttons.prev.onclick = () => { pause(); showStep(currentIndex - 1); };
buttons.play.onclick = play;
buttons.pause.onclick = pause;
buttons.reset.onclick = () => { pause(); showStep(0); };

//  Talking to Flask 
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

async function runAlgorithm() {
  pause();
  errorBox.classList.add("hidden");
  try {
    const response = await fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph: input.value }),
    });
    const data = await response.json();
    if (!response.ok) { showError(data.error); return; }
    result = data;
    steps = data.steps;
    vertices = data.vertices;
    drawGraph();
    showStep(0);
  } catch (error) {
    showError("Could not reach the server. Is Flask running?");
  }
}

function clearAll() {
  pause();
  input.value = "";
  errorBox.classList.add("hidden");
  if (cy) { cy.destroy(); cy = null; }
  steps = [];
  vertices = [];
  currentIndex = 0;
  stateBody.innerHTML = "";
  stepText.textContent = 'Enter a graph and press "Run Algorithm".';
  cycleResult.classList.add("hidden");
  stepCounter.textContent = "Step 0 / 0";
  updateButtons();
}

document.getElementById("run-btn").onclick = runAlgorithm;
document.getElementById("clear-btn").onclick = clearAll;
document.getElementById("sample-select").onchange = (event) => {
  if (SAMPLES[event.target.value]) input.value = SAMPLES[event.target.value];
};

input.value = SAMPLES.cycle;
updateButtons();
