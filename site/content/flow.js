// ../token-dance/src/lib/flow.ts
var flowAxes = ["provider", "project", "model"];
var parts = ["read", "fresh", "write", "output", "unclassified"];
function buildFlow(paths, limit = 6) {
  const columns = Array.from({ length: 6 }, () => /* @__PURE__ */ new Map());
  let id = 0;
  function node(column, key) {
    const map = columns[column];
    if (!map.has(key)) map.set(key, { id: id++, key, column, value: 0, members: [] });
    return map.get(key);
  }
  const visible = flowAxes.map((axis, index) => {
    const totals = /* @__PURE__ */ new Map();
    for (const p of paths) totals.set(p[axis], (totals.get(p[axis]) ?? 0) + p.tokens);
    const sorted = [...totals].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
    const keep = /* @__PURE__ */ new Set();
    for (const [key, value] of sorted) {
      if (sorted.length <= limit || keep.size < limit - 1) keep.add(key);
      else node(index, null).members.push({ key, value });
    }
    return keep;
  });
  const edges = /* @__PURE__ */ new Map();
  const providers = /* @__PURE__ */ new Map();
  const routes = [];
  for (const path of paths) {
    const start = flowAxes.map((axis, i) => node(i, visible[i].has(path[axis]) ? path[axis] : null));
    const sources = providers.get(start[1]) ?? /* @__PURE__ */ new Map();
    sources.set(path.provider, (sources.get(path.provider) ?? 0) + path.tokens);
    providers.set(start[1], sources);
    for (const part of parts) {
      const value = path.parts[part];
      if (!value) continue;
      const nodes = [...start, node(3, "total")];
      if (part === "output" || part === "unclassified") nodes.push(node(4, part));
      else nodes.push(node(4, "input"), node(5, part));
      const links2 = [];
      nodes.forEach((target, i) => {
        target.value += value;
        if (!i) return;
        const source = nodes[i - 1];
        const key = source.id + "/" + target.id;
        const link = edges.get(key) ?? { source, target, value: 0 };
        link.value += value;
        links2.push(link);
        edges.set(key, link);
      });
      routes.push({ nodes, links: links2, value });
    }
  }
  const links = [...edges.values()];
  const layers = columns.map((map) => [...map.values()].sort((a, b) => b.value - a.value || a.id - b.id));
  for (const col of [1, 2]) {
    const rank = new Map(layers[col - 1].map((n, i) => [n, i]));
    const position = (n) => links.reduce((sum, l) => sum + (l.target === n ? rank.get(l.source) * l.value / n.value : 0), 0);
    layers[col].sort((a, b) => position(a) - position(b));
  }
  const order = ["input", "output", "unclassified", "read", "fresh", "write"];
  for (const i of [4, 5]) layers[i].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  const total = layers[3][0]?.value ?? 0;
  return { layers, links, routes, total, providers };
}
function traceFlow(graph, hit) {
  const amounts = /* @__PURE__ */ new Map();
  for (const route of graph.routes) {
    if ("id" in hit ? !route.nodes.includes(hit) : !route.links.includes(hit)) continue;
    for (const item of [...route.nodes, ...route.links]) {
      amounts.set(item, (amounts.get(item) ?? 0) + route.value);
    }
  }
  return amounts;
}
function layoutFlow(graph, width, height) {
  const { layers, links, total } = graph;
  const boxes = /* @__PURE__ */ new Map();
  const lastColumn = width < 705 ? 98 : width < 960 ? 119 : 155;
  const colX = [0, 0.207, 0.425, 0.639, 0.817, 1].map((v) => 7 + v * (width - lastColumn));
  let lo = 0, hi = total ? height * 0.72 / total : 0;
  const slotHeight = height < 370 ? 48 : 56;
  const extent = (n, scale) => Math.max(slotHeight, n.value * scale + 18);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (layers.some((layer) => layer.reduce((sum, n) => sum + extent(n, mid), 0) > height)) hi = mid;
    else lo = mid;
  }
  layers.forEach((nodes, column) => {
    const space = height - nodes.reduce((sum, n) => sum + extent(n, lo), 0);
    const gap = Math.min(42, space / Math.max(1, nodes.length - 1));
    const available = space - gap * Math.max(0, nodes.length - 1);
    const input = layers[4].find((n) => n.key === "input");
    const inputBox = input && boxes.get(input);
    const center = column === 5 && inputBox ? inputBox.y + inputBox.h / 2 : height / 2;
    let top = Math.max(0, Math.min(available, center - (height - available) / 2));
    for (const n of nodes) {
      const slot = extent(n, lo), h = n.value * lo;
      boxes.set(n, { x: colX[column], y: top + (slot - h) / 2, h });
      top += slot + gap;
    }
  });
  const from = /* @__PURE__ */ new Map();
  const to = /* @__PURE__ */ new Map();
  for (const [n, box] of boxes) {
    let sy = box.y, ty = box.y;
    for (const l of links.filter((l2) => l2.source === n).sort((a, b) => boxes.get(a.target).y - boxes.get(b.target).y)) {
      from.set(l, sy);
      sy += lo * l.value;
    }
    for (const l of links.filter((l2) => l2.target === n).sort((a, b) => boxes.get(a.source).y - boxes.get(b.source).y)) {
      to.set(l, ty);
      ty += lo * l.value;
    }
  }
  function ribbon(link, value = link.value) {
    const a = boxes.get(link.source), b = boxes.get(link.target);
    const x = a.x, end = b.x, dx = (end - x) * 0.47;
    const y = from.get(link), z = to.get(link), h = value * lo;
    return `M${x} ${y} C${x + dx} ${y} ${end - dx} ${z} ${end} ${z} v${h} C${end - dx} ${z + h} ${x + dx} ${y + h} ${x} ${y + h} Z`;
  }
  const branches = links.filter((l) => l.source.column === 0);
  const split = new Set(layers[0].filter((n) => branches.filter((l) => l.source === n).length > 1));
  const branchLabels = /* @__PURE__ */ new Map();
  for (const l of branches.sort((a, b) => b.value - a.value)) {
    if (!split.has(l.source) || !l.source.key || !l.target.key || lo * l.value < 10) continue;
    const h = l.value * lo;
    if (Math.abs(from.get(l) - to.get(l)) > 2 * h) continue;
    const y = to.get(l) + h / 2;
    if (layers[0].some((n) => {
      const b = boxes.get(n);
      return Math.abs(b.y + b.h / 2 - y) < 40;
    }) || [...branchLabels.values()].some((other) => Math.abs(other - y) < 29)) continue;
    branchLabels.set(l, y);
  }
  return { boxes, ribbon, colX, branchLabels, split, scale: lo };
}
export {
  buildFlow,
  layoutFlow,
  traceFlow
};
