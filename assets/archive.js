const tools = document.querySelector(".tools");
if (tools) {
  const rows = [...document.querySelectorAll("article")];
  const search = tools.querySelector("input");
  const review = tools.querySelector("select");
  const order = tools.querySelector("#order");
  function sortRows() {
    if (!order) return;
    const sorted = [...rows].sort((a, b) => {
      const byId = a.dataset.id.localeCompare(b.dataset.id);
      if (order.value === "updated") return b.dataset.updated.localeCompare(a.dataset.updated) || byId;
      return order.value === "desc" ? -byId : byId;
    });
    for (const row of sorted) tools.parentElement.append(row);
  }
  function filter() {
    let count = 0;
    const term = search.value.toLowerCase().trim();
    for (const row of rows) {
      const text = row.textContent + " " + row.dataset.abstract + " " + row.dataset.legacy;
      row.hidden = (review.value && row.dataset.review !== review.value)
        || !text.toLowerCase().includes(term);
      if (!row.hidden) count++;
    }
    document.querySelector("#count").textContent = count + (count === 1 ? " entry" : " entries");
    document.querySelector("#missing").hidden = count > 0;
  }
  tools.hidden = false;
  tools.addEventListener("input", filter);
  if (order) order.addEventListener("change", sortRows);
  window.addEventListener("pageshow", () => {sortRows(); filter()});
  filter();
}

for (const button of document.querySelectorAll(".citation + button")) {
  if (!navigator.clipboard) continue;
  button.hidden = false;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      button.textContent = "Copied";
      setTimeout(() => button.textContent = "Copy citation", 1800);
    } catch {
      button.textContent = "Select the citation above to copy";
    }
  });
}

// A tubular trefoil, projected from 3D and drawn from the back towards the viewer.
function drawKnot(canvas) {
  const {sin, cos, hypot, PI} = Math;
  const resolution = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * resolution);
  canvas.height = Math.round(canvas.width * 550 / 900);
  const ctx = canvas.getContext("2d");
  const compact = canvas.clientWidth < 300;
  const steps = compact ? 112 : 256, lines = compact ? 16 : 28;
  const path = t => {
    const x = sin(t) + 2*sin(2*t), y = cos(t) - 2*cos(2*t), z = -sin(3*t);
    return [x*cos(.27) - y*sin(.27), y*cos(.27) + x*sin(.27), z];
  };
  function ring(i) {
    const t = i*2*PI/steps;
    const [x,y,z] = path(t);
    const delta = path(t+.0001).map((v,j) => v-[x,y,z][j]);
    const [a,b,c] = delta.map(v => v/hypot(...delta));
    const h = hypot(a,b);
    return Array.from({length:lines}, (_,j) => {
      const angle = j*2*PI/lines;
      const u = .58*cos(angle)/h, v = .58*sin(angle)/h;
      return [x-b*u-a*c*v, y+a*u-b*c*v, z+h*h*v];
    });
  }
  const rings = Array.from({length:steps}, (_,i) => ring(i));
  const faces = [];
  rings.forEach((r,i) => {
    const next = rings[(i+1)%steps];
    r.forEach((p,j) => {
      const k = (j+1)%lines;
      const points = [p,next[j],next[k],r[k]];
      faces.push({points, depth:points.reduce((sum,v) => sum+v[2],0)});
    });
  });
  const xs = rings.flat().map(p => p[0]), ys = rings.flat().map(p => p[1]);
  const scale = (a,size) => {
    const min = Math.min(...a), max = Math.max(...a);
    return v => size * (.02 + .96*(v-min)/(max-min));
  };
  const X = scale(xs,canvas.width), Y = scale(ys,canvas.height);
  ctx.lineJoin = "round";
  ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue("--amss-green").trim();
  for (const {points} of faces.sort((a,b) => a.depth-b.depth)) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(X(x),Y(y));
    ctx.closePath();
    ctx.fillStyle = "#faf9f4";
    ctx.fill();
    ctx.lineWidth = (compact ? .79 : .7) * resolution;
    ctx.stroke();
  }
}
const canvas = document.querySelector("canvas");
if (canvas) drawKnot(canvas);
