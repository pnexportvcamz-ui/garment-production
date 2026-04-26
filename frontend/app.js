const API = "http://localhost:4000/api";
const MASTER_TYPES = ["buyers", "styles", "fabrics", "colors", "sizes", "units", "seasons"];

const el = {
  masterType: document.querySelector("#masterType"),
  masterCode: document.querySelector("#masterCode"),
  masterName: document.querySelector("#masterName"),
  saveMaster: document.querySelector("#saveMaster"),
  poNo: document.querySelector("#poNo"),
  quantity: document.querySelector("#quantity"),
  exFactoryDate: document.querySelector("#exFactoryDate"),
  buyerId: document.querySelector("#buyerId"),
  styleId: document.querySelector("#styleId"),
  fabricId: document.querySelector("#fabricId"),
  colorId: document.querySelector("#colorId"),
  sizeId: document.querySelector("#sizeId"),
  unitId: document.querySelector("#unitId"),
  seasonId: document.querySelector("#seasonId"),
  saveOrder: document.querySelector("#saveOrder"),
  ordersBody: document.querySelector("#ordersBody"),
  kpis: document.querySelector("#kpis"),
  stages: document.querySelector("#stages"),
  log: document.querySelector("#log")
};

let optionsState = { version: 0 };

function log(msg) {
  el.log.textContent = `[${new Date().toISOString()}] ${msg}\n` + el.log.textContent;
}

function setSelectOptions(select, items, label) {
  const prev = select.value;
  select.innerHTML = `<option value="">Select ${label}</option>`;
  items.forEach((item) => {
    const op = document.createElement("option");
    op.value = String(item.id);
    op.textContent = item.label;
    select.append(op);
  });
  if (items.some((x) => String(x.id) === prev)) {
    select.value = prev;
  }
}

async function refreshMasters() {
  const res = await fetch(`${API}/masters/options`, { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to load masters");

  optionsState = data;
  setSelectOptions(el.buyerId, data.buyers, "Buyer");
  setSelectOptions(el.styleId, data.styles, "Style");
  setSelectOptions(el.fabricId, data.fabrics, "Fabric");
  setSelectOptions(el.colorId, data.colors, "Color");
  setSelectOptions(el.sizeId, data.sizes, "Size");
  setSelectOptions(el.unitId, data.units, "Unit");
  setSelectOptions(el.seasonId, data.seasons, "Season");

  log(`Master sync complete. version=${data.version}`);
}

async function createMaster() {
  const type = el.masterType.value;
  const payload = { code: el.masterCode.value, name: el.masterName.value };
  const res = await fetch(`${API}/masters/${type}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Save master failed");

  el.masterCode.value = "";
  el.masterName.value = "";
  await refreshMasters();
  log(`Master created: ${data.master.label}`);
}

async function createOrder() {
  const payload = {
    poNo: el.poNo.value,
    quantity: Number(el.quantity.value),
    exFactoryDate: el.exFactoryDate.value,
    buyerId: Number(el.buyerId.value),
    styleId: Number(el.styleId.value),
    fabricId: Number(el.fabricId.value),
    colorId: Number(el.colorId.value),
    sizeId: Number(el.sizeId.value),
    unitId: Number(el.unitId.value),
    seasonId: Number(el.seasonId.value)
  };

  const res = await fetch(`${API}/production/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Create order failed");

  log(`Order created: ${data.order.poNo}`);
  await Promise.all([refreshOrders(), refreshDashboard()]);
}

async function updateOperation(operationId, completedQty) {
  const res = await fetch(`${API}/production/operations/${operationId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completedQty })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Update operation failed");
  log(`Operation ${operationId} updated to ${completedQty}`);
  await Promise.all([refreshOrders(), refreshDashboard()]);
}

async function refreshOrders() {
  const res = await fetch(`${API}/production/orders`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Load orders failed");

  el.ordersBody.innerHTML = "";
  data.items.forEach((order) => {
    order.operations.forEach((op) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${order.poNo}</td>
        <td>${order.links.buyer.label}</td>
        <td>${order.status}</td>
        <td>${op.stage}</td>
        <td>${op.completedQty}/${op.targetQty}</td>
        <td><input type="number" min="0" max="${op.targetQty}" value="${op.completedQty}" data-op-id="${op.id}" style="width:80px" /></td>
      `;
      el.ordersBody.append(tr);
    });
  });

  el.ordersBody.querySelectorAll("input[data-op-id]").forEach((input) => {
    input.addEventListener("change", async () => {
      try {
        await updateOperation(input.dataset.opId, Number(input.value));
      } catch (err) {
        log(`ERROR update op: ${err.message}`);
      }
    });
  });
}

async function refreshDashboard() {
  const res = await fetch(`${API}/dashboard/summary`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Load dashboard failed");

  el.kpis.innerHTML = `
    <span class="kpi">Orders: ${data.totals.orders}</span>
    <span class="kpi">Open: ${data.totals.openOrders}</span>
    <span class="kpi">In Progress: ${data.totals.inProgressOrders}</span>
    <span class="kpi">Done: ${data.totals.doneOrders}</span>
  `;
  el.stages.textContent = data.stageCompletion
    .map((x) => `${x.stage} ${x.completed}/${x.target}`)
    .join(" | ");
}

function bootstrapMasterType() {
  MASTER_TYPES.forEach((type) => {
    const op = document.createElement("option");
    op.value = type;
    op.textContent = type.toUpperCase();
    el.masterType.append(op);
  });
}

el.saveMaster.addEventListener("click", async () => {
  try {
    await createMaster();
  } catch (err) {
    log(`ERROR master save: ${err.message}`);
  }
});

el.saveOrder.addEventListener("click", async () => {
  try {
    await createOrder();
  } catch (err) {
    log(`ERROR order create: ${err.message}`);
  }
});

(async function init() {
  try {
    bootstrapMasterType();
    await refreshMasters();
    await refreshOrders();
    await refreshDashboard();
    log(`ERP ready. Masters version ${optionsState.version}`);
  } catch (err) {
    log(`BOOT ERROR: ${err.message}`);
  }
})();
