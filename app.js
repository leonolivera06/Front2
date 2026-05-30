const API_BASE = "https://back2-uywq.onrender.com";

const frontVersionEl = document.getElementById("frontVersion");
const backStatusEl = document.getElementById("backStatus");
const msgEl = document.getElementById("msg");

const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const qtyInput = document.getElementById("qty");

const pendingEl = document.getElementById("pending");
const boughtEl = document.getElementById("bought");

// Atualizei a versão do front para refletir a tag v1.1.0 que você vai criar
frontVersionEl.textContent = "v1.1.0"; 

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

// --- NOVO CÓDIGO DA PARTE 2: Chamada da rota /v1 exigida ---
async function chamarAPI() {
  try {
    // Para tirar o Print 2 do front-end consumindo o Docker local,
    // comente a linha abaixo e use um fetch para a URL do seu back-end no Codespaces.
    // Exemplo: const resposta = await fetch("https://SEU-CODESPACE-5000.app.github.dev/v1");
    
    const resposta = await fetch(`${API_BASE}/v1`);
    const dados = await resposta.json();
    
    const respostaEl = document.getElementById("resposta");
    if (respostaEl) {
      respostaEl.textContent = `${dados.message} chamada em ${dados.chamada_em}`;
    }
  } catch (err) {
    console.error("Erro ao chamar a rota /v1 do professor:", err);
  }
}
// -----------------------------------------------------------

loadHealth();
refresh();
chamarAPI(); // Inicia a chamada da Parte 2 assim que o app carrega