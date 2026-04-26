import { nextId, readDb, updateDb } from "../data/db.js";
import { getMasterById } from "./masterService.js";

const FLOW = ["Cutting", "Sewing", "Finishing", "Packing"];

export function createProductionOrder(payload) {
  const poNo = String(payload.poNo ?? "").trim().toUpperCase();
  const quantity = Number(payload.quantity ?? 0);
  if (!poNo || quantity <= 0) throw new Error("poNo and positive quantity are required");

  const links = {
    buyer: getMasterById("buyers", payload.buyerId),
    style: getMasterById("styles", payload.styleId),
    fabric: getMasterById("fabrics", payload.fabricId),
    color: getMasterById("colors", payload.colorId),
    size: getMasterById("sizes", payload.sizeId),
    unit: getMasterById("units", payload.unitId),
    season: getMasterById("seasons", payload.seasonId)
  };

  return updateDb((db) => {
    const duplicatePo = db.production.orders.find((o) => o.poNo === poNo);
    if (duplicatePo) throw new Error(`PO '${poNo}' already exists`);

    const orderId = nextId(db);
    const order = {
      id: orderId,
      poNo,
      quantity,
      exFactoryDate: String(payload.exFactoryDate ?? "").trim() || null,
      status: "OPEN",
      links,
      createdAt: new Date().toISOString()
    };

    db.production.orders.push(order);

    FLOW.forEach((stage) => {
      db.production.operations.push({
        id: nextId(db),
        orderId,
        stage,
        targetQty: quantity,
        completedQty: 0,
        status: "PENDING",
        updatedAt: new Date().toISOString()
      });
    });

    return { order };
  });
}

export function listOrders() {
  const db = readDb();
  return db.production.orders.map((order) => ({
    ...order,
    operations: db.production.operations.filter((op) => op.orderId === order.id)
  }));
}

export function updateOperationProgress(operationId, completedQty) {
  return updateDb((db) => {
    const op = db.production.operations.find((x) => x.id === Number(operationId));
    if (!op) throw new Error(`Operation not found: ${operationId}`);

    const qty = Number(completedQty);
    if (Number.isNaN(qty) || qty < 0 || qty > op.targetQty) {
      throw new Error(`completedQty must be between 0 and ${op.targetQty}`);
    }

    op.completedQty = qty;
    op.status = qty === 0 ? "PENDING" : qty < op.targetQty ? "IN_PROGRESS" : "DONE";
    op.updatedAt = new Date().toISOString();

    const orderOps = db.production.operations.filter((x) => x.orderId === op.orderId);
    const order = db.production.orders.find((x) => x.id === op.orderId);
    if (order) {
      order.status = orderOps.every((x) => x.status === "DONE")
        ? "DONE"
        : orderOps.some((x) => x.status === "IN_PROGRESS" || x.status === "DONE")
          ? "IN_PROGRESS"
          : "OPEN";
    }

    return { operation: op, order };
  });
}

export function getDashboard() {
  const db = readDb();
  const orders = db.production.orders;
  const operations = db.production.operations;

  return {
    totals: {
      orders: orders.length,
      openOrders: orders.filter((o) => o.status === "OPEN").length,
      inProgressOrders: orders.filter((o) => o.status === "IN_PROGRESS").length,
      doneOrders: orders.filter((o) => o.status === "DONE").length
    },
    stageCompletion: FLOW.map((stage) => {
      const stageOps = operations.filter((op) => op.stage === stage);
      const target = stageOps.reduce((sum, op) => sum + op.targetQty, 0);
      const completed = stageOps.reduce((sum, op) => sum + op.completedQty, 0);
      return { stage, completed, target };
    })
  };
}
