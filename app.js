const API_BASE = "https://back2-uywq.onrender.com";

const frontVersionEl = document.getElementById("frontVersion");
const backStatusEl = document.getElementById("backStatus");
const msgEl = document.getElementById("msg");

const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const qtyInput = document.getElementById("qty");

const pendingEl = document.getElementById("pending");
const boughtEl = document.getElementById("bought");

frontVersionEl.textContent = "v1.0.0";

async function fetchJson(path, options) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function renderList(listEl, items, buttonText, onClick) {
  listEl.innerHTML = "";
  for (const item of items) {
    const li = document.createElement("li");
    li.className = "item";

    const text = document.createElement("span");
    text.textContent = `${item.name} (x${item.quantity})`;

    const btn = document.createElement("button");
    btn.textContent = buttonText;
    btn.addEventListener("click", () => onClick(item.id));

    li.appendChild(text);
    li.appendChild(btn);
    listEl.appendChild(li);
  }
}

async function refresh() {
  const [pending, bought] = await Promise.all([
    fetchJson("/items?status=pending"),
    fetchJson("/items?status=bought")
  ]);

  renderList(pendingEl, pending, "Comprado", toggleItem);
  renderList(boughtEl, bought, "Desfazer", toggleItem);
}

async function toggleItem(id) {
  msgEl.textContent = "";
  await fetchJson(`/items/${id}/toggle`, { method: "PATCH" });
  await refresh();
}

async function loadHealth() {
  try {
    const health = await fetchJson("/health");
    backStatusEl.textContent = `${health.status} (${health.version})`;
  } catch {
    backStatusEl.textContent = "offline";
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  msgEl.textContent = "";
  try {
    await fetchJson("/items", {
      method: "POST",
      body: JSON.stringify({
        name: nameInput.value,
        quantity: Number(qtyInput.value)
      })
    });
    nameInput.value = "";
    qtyInput.value = "1";
    await refresh();
  } catch (err) {
    msgEl.textContent = err.message;
  }
});

loadHealth();
refresh();