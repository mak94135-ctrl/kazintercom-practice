const STORAGE_KEY = "kazintercom_practice_v1";
const THEME_KEY = "kazintercom_theme";

const DEFAULT_DATA = {
  catalog: [
    { id: 1, name: "GPON Интернет 100 Мбит/с", category: "Интернет", price: 4870, unit: "ай", desc: "Тұрақты талшықты-оптикалық үй және кеңсе интернеті." },
    { id: 2, name: "GPON Интернет 200 Мбит/с", category: "Интернет", price: 7770, unit: "ай", desc: "Жоғары жылдамдықты онлайн жұмыс пен 4K видео үшін." },
    { id: 3, name: "Интернет 120 Мбит/с + TVcom", category: "Интернет", price: 9740, unit: "ай", desc: "Жылдам интернет пен цифрлық телевидение пакеті." },
    { id: 4, name: "Интернет 500 Мбит/с + TVcom Премиум", category: "Интернет", price: 18540, unit: "ай", desc: "Үлкен үйлер мен шағын кеңселерге арналған премиум пакет." },
    { id: 5, name: "Wi-Fi кіру нүктесін (точка доступа) орнату", category: "Орнату қызметі", price: 15000, unit: "бір реттік", desc: "Құрылғыны монтаж жасау, баптау және сигналды тексеру." },
    { id: 6, name: "ONT роутерін жалға беру", category: "Wi-Fi / Жабдық", price: 810, unit: "ай", desc: "Қос диапазонды GPON Wi-Fi роутері." }
  ],
  clients: [
    { id: 1, name: "Асқар Нұрланов", type: "Жеке тұлға", phone: "+7 701 512 34 11", address: "Алматы қ., Абай даңғ., 44" },
    { id: 2, name: "ТОО «Almaty Build»", type: "Заңды тұлға", phone: "+7 727 311 20 80", address: "Алматы қ., Сәтбаев к-сі, 30" },
    { id: 3, name: "Әйгерім Садыкова", type: "Жеке тұлға", phone: "+7 777 840 19 25", address: "Алматы қ., Манас к-сі, 18" },
    { id: 4, name: "«Nomad Coffee» кофеханасы", type: "Заңды тұлға", phone: "+7 705 220 45 90", address: "Алматы қ., Жібек Жолы к-сі, 72" }
  ],
  orders: [
    { id: 101, date: "2026-09-18", clientId: 1, serviceId: 1, qty: 3, amount: 14610, status: "Аяқталды" },
    { id: 102, date: "2026-10-05", clientId: 2, serviceId: 5, qty: 2, amount: 30000, status: "Аяқталды" },
    { id: 103, date: "2026-10-22", clientId: 4, serviceId: 4, qty: 1, amount: 18540, status: "Аяқталды" },
    { id: 104, date: "2026-11-11", clientId: 3, serviceId: 2, qty: 2, amount: 15540, status: "Жұмыста" },
    { id: 105, date: "2026-12-03", clientId: 2, serviceId: 6, qty: 4, amount: 3240, status: "Жұмыста" },
    { id: 106, date: "2026-12-19", clientId: 4, serviceId: 3, qty: 1, amount: 9740, status: "Жаңа" }
  ]
};

let state = loadState();
let chartInstance = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = JSON.parse(JSON.stringify(DEFAULT_DATA));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const saved = JSON.parse(raw);
    // Сақталған дерек бүлінген болса, демо-деректерге қайтамыз
    const valid = saved && ["catalog", "clients", "orders"].every(k => Array.isArray(saved[k]));
    return valid ? saved : JSON.parse(JSON.stringify(DEFAULT_DATA));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast("Деректерді браузерде сақтау мүмкін болмады");
  }
}

// Пайдаланушы енгізген мәтінді HTML-ге қауіпсіз шығару
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

// Жергілікті уақыт бойынша бүгінгі күн (toISOString UTC күнін береді)
function todayLocal() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatMoney(num) {
  return Number(num || 0).toLocaleString("ru-RU") + " ₸";
}

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function getClientName(id) {
  const c = state.clients.find(x => x.id === Number(id));
  return c ? c.name : "Белгісіз клиент";
}

function getService(id) {
  return state.catalog.find(x => x.id === Number(id));
}

// Навигация
const tabTitles = {
  dashboard: "Басты бет",
  orders: "Тапсырыстар",
  clients: "Клиенттер",
  catalog: "Каталог және тарифтер",
  calculator: "Калькулятор"
};

function switchTab(tab) {
  document.querySelectorAll(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.tab === tab));
  document.querySelectorAll(".tab-content").forEach(sec => sec.classList.toggle("active", sec.id === `tab-${tab}`));
  document.getElementById("pageTitle").textContent = tabTitles[tab] || "Басты бет";
  document.getElementById("sidebar").classList.remove("open");
  if (tab === "dashboard") renderChart();
}

document.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.goto)));
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

// Тақырып
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.getElementById("themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
}
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch { /* сақтау қолжетімсіз */ }
  renderChart();
});
try {
  if (localStorage.getItem(THEME_KEY) === "dark") applyTheme("dark");
} catch { /* сақтау қолжетімсіз */ }

// Модальді терезелер
function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }
document.querySelectorAll("[data-close]").forEach(btn => btn.addEventListener("click", () => closeModal(btn.dataset.close)));

// Dashboard & Chart
function renderDashboard() {
  const totalOrders = state.orders.length;
  const totalClients = state.clients.length;
  const inProgress = state.orders.filter(o => o.status === "Жұмыста").length;
  const revenue = state.orders.filter(o => o.status !== "Бас тартылды").reduce((s, o) => s + Number(o.amount), 0);

  document.getElementById("kpiTotalOrders").textContent = totalOrders;
  document.getElementById("kpiTotalClients").textContent = totalClients;
  document.getElementById("kpiInProgress").textContent = inProgress;
  document.getElementById("kpiTotalRevenue").textContent = formatMoney(revenue);

  const recent = [...state.orders].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  document.getElementById("recentOrdersList").innerHTML = recent.map(o => {
    const svc = getService(o.serviceId);
    return `
      <div class="recent-item">
        <div>
          <strong>${escapeHtml(getClientName(o.clientId))}</strong>
          <span>${escapeHtml(svc ? svc.name : "Қызмет")} • ${escapeHtml(o.date)}</span>
        </div>
        <div class="recent-amount">
          <div>${formatMoney(o.amount)}</div>
          <span class="badge">${escapeHtml(o.status)}</span>
        </div>
      </div>`;
  }).join("") || `<p class="muted">Тапсырыстар жоқ</p>`;

  renderChart();
}

function renderChart() {
  const canvas = document.getElementById("ordersChart");
  if (!canvas || typeof Chart === "undefined") return;

  const months = {};
  state.orders.forEach(o => {
    if (o.status === "Бас тартылды") return;
    const key = o.date.slice(0, 7);
    months[key] = (months[key] || 0) + Number(o.amount);
  });

  const labels = Object.keys(months).sort();
  const data = labels.map(k => months[k]);
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#cbd5e1" : "#475569";

  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Тапсырыс сомасы (₸)",
        data,
        backgroundColor: "rgba(37, 99, 235, 0.78)",
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: textColor }, grid: { display: false } },
        y: { ticks: { color: textColor }, grid: { color: isDark ? "#334155" : "#e2e8f0" } }
      }
    }
  });
}

// Тапсырыстар
function renderOrders() {
  const q = document.getElementById("orderSearch").value.trim().toLowerCase();
  const st = document.getElementById("orderStatusFilter").value;
  const rows = state.orders
    .filter(o => {
      const name = getClientName(o.clientId).toLowerCase();
      const svc = (getService(o.serviceId)?.name || "").toLowerCase();
      const matchQ = !q || name.includes(q) || svc.includes(q);
      const matchSt = st === "all" || o.status === st;
      return matchQ && matchSt;
    })
    .sort((a, b) => b.id - a.id);

  document.getElementById("ordersTableBody").innerHTML = rows.map(o => {
    const svc = getService(o.serviceId);
    const statuses = ["Жаңа", "Жұмыста", "Аяқталды", "Бас тартылды"];
    return `
      <tr>
        <td>#${o.id}</td>
        <td>${escapeHtml(o.date)}</td>
        <td><strong>${escapeHtml(getClientName(o.clientId))}</strong></td>
        <td>${escapeHtml(svc ? svc.name : "—")}</td>
        <td>${o.qty}</td>
        <td><strong>${formatMoney(o.amount)}</strong></td>
        <td>
          <select class="status-select" onchange="updateOrderStatus(${o.id}, this.value)">
            ${statuses.map(s => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td><button class="btn-danger-sm" onclick="deleteOrder(${o.id})">Жою</button></td>
      </tr>`;
  }).join("") || `<tr><td colspan="8" class="muted">Дерек табылмады</td></tr>`;
}

window.updateOrderStatus = function (id, newStatus) {
  const o = state.orders.find(x => x.id === id);
  if (!o) return;
  o.status = newStatus;
  saveState();
  renderAll();
  showToast(`Тапсырыс #${id} мәртебесі жаңартылды`);
};

window.deleteOrder = function (id) {
  if (!confirm(`Тапсырыс #${id} жойылсын ба?`)) return;
  state.orders = state.orders.filter(x => x.id !== id);
  saveState();
  renderAll();
  showToast(`Тапсырыс #${id} жойылды`);
};

document.getElementById("orderSearch").addEventListener("input", renderOrders);
document.getElementById("orderStatusFilter").addEventListener("change", renderOrders);

// CSV экспорт
function csvCell(value) {
  if (typeof value === "number") return value;
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = "'" + text; // Excel формула деп қабылдамауы үшін
  return `"${text.replace(/"/g, '""')}"`;
}
document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const headers = ["ID", "Күні", "Клиент", "Қызмет", "Саны", "Сома (₸)", "Мәртебе"];
  const lines = state.orders.map(o => [
    o.id,
    o.date,
    getClientName(o.clientId),
    getService(o.serviceId)?.name || "",
    o.qty,
    o.amount,
    o.status
  ].map(csvCell).join(";"));
  const csv = "\uFEFF" + [headers.join(";"), ...lines].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "kazintercom_orders.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast("CSV файл жүктелді");
});

// Тапсырыс қосу
function openOrderModal() {
  document.getElementById("orderForm").reset();
  populateSelects();
  updateOrderModalAmount();
  openModal("orderModal");
}
function updateOrderModalAmount() {
  const svc = getService(document.getElementById("orderServiceInput").value);
  const qty = Number(document.getElementById("orderQtyInput").value || 1);
  document.getElementById("orderAmountInput").value = svc ? svc.price * qty : 0;
}
document.getElementById("quickNewOrderBtn").addEventListener("click", openOrderModal);
document.getElementById("addOrderBtn").addEventListener("click", openOrderModal);
document.getElementById("orderServiceInput").addEventListener("change", updateOrderModalAmount);
document.getElementById("orderQtyInput").addEventListener("input", updateOrderModalAmount);

document.getElementById("orderForm").addEventListener("submit", e => {
  e.preventDefault();
  const nextId = state.orders.length ? Math.max(...state.orders.map(o => o.id)) + 1 : 101;
  state.orders.push({
    id: nextId,
    date: todayLocal(),
    clientId: Number(document.getElementById("orderClientInput").value),
    serviceId: Number(document.getElementById("orderServiceInput").value),
    qty: Number(document.getElementById("orderQtyInput").value),
    amount: Number(document.getElementById("orderAmountInput").value),
    status: document.getElementById("orderStatusInput").value
  });
  saveState();
  closeModal("orderModal");
  renderAll();
  showToast(`Тапсырыс #${nextId} сәтті қосылды`);
});

// Клиенттер
function renderClients() {
  const q = document.getElementById("clientSearch").value.trim().toLowerCase();
  const rows = state.clients.filter(c => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q));
  document.getElementById("clientsTableBody").innerHTML = rows.map(c => {
    const count = state.orders.filter(o => o.clientId === c.id).length;
    return `
      <tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td><span class="badge">${escapeHtml(c.type)}</span></td>
        <td>${escapeHtml(c.phone)}</td>
        <td>${escapeHtml(c.address)}</td>
        <td>${count}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="editClient(${c.id})">Өңдеу</button>
          <button class="btn-danger-sm" onclick="deleteClient(${c.id})">Жою</button>
        </td>
      </tr>`;
  }).join("") || `<tr><td colspan="6" class="muted">Клиенттер табылмады</td></tr>`;
}

document.getElementById("clientSearch").addEventListener("input", renderClients);
document.getElementById("addClientBtn").addEventListener("click", () => {
  document.getElementById("clientModalTitle").textContent = "Жаңа клиент";
  document.getElementById("clientEditId").value = "";
  document.getElementById("clientForm").reset();
  openModal("clientModal");
});

window.editClient = function (id) {
  const c = state.clients.find(x => x.id === id);
  if (!c) return;
  document.getElementById("clientModalTitle").textContent = "Клиентті өңдеу";
  document.getElementById("clientEditId").value = c.id;
  document.getElementById("clientNameInput").value = c.name;
  document.getElementById("clientTypeInput").value = c.type;
  document.getElementById("clientPhoneInput").value = c.phone;
  document.getElementById("clientAddressInput").value = c.address;
  openModal("clientModal");
};

window.deleteClient = function (id) {
  const c = state.clients.find(x => x.id === id);
  if (!c) return;
  if (state.orders.some(o => o.clientId === id)) {
    showToast("Бұл клиенттің тапсырыстары бар, алдымен соларды жойыңыз");
    return;
  }
  if (!confirm(`«${c.name}» клиенті жойылсын ба?`)) return;
  state.clients = state.clients.filter(x => x.id !== id);
  saveState();
  renderAll();
  showToast("Клиент жойылды");
};

document.getElementById("clientForm").addEventListener("submit", e => {
  e.preventDefault();
  const editId = document.getElementById("clientEditId").value;
  const payload = {
    name: document.getElementById("clientNameInput").value.trim(),
    type: document.getElementById("clientTypeInput").value,
    phone: document.getElementById("clientPhoneInput").value.trim(),
    address: document.getElementById("clientAddressInput").value.trim()
  };
  if (!payload.name || !payload.phone || !payload.address) {
    showToast("Барлық өрісті толтырыңыз");
    return;
  }
  if (editId) {
    const idx = state.clients.findIndex(c => c.id === Number(editId));
    if (idx >= 0) state.clients[idx] = { ...state.clients[idx], ...payload };
    showToast("Клиент дерегі жаңартылды");
  } else {
    const nextId = state.clients.length ? Math.max(...state.clients.map(c => c.id)) + 1 : 1;
    state.clients.push({ id: nextId, ...payload });
    showToast("Жаңа клиент қосылды");
  }
  saveState();
  closeModal("clientModal");
  renderAll();
});

// Каталог
function renderCatalog() {
  document.getElementById("catalogGrid").innerHTML = state.catalog.map(item => `
    <div class="catalog-card">
      <div>
        <span class="badge">${escapeHtml(item.category)}</span>
        <h3>${escapeHtml(item.name)}</h3>
        <p>${escapeHtml(item.desc)}</p>
      </div>
      <div>
        <div class="catalog-price">${formatMoney(item.price)} <span class="muted" style="font-size:13px">/ ${escapeHtml(item.unit)}</span></div>
      </div>
    </div>
  `).join("");
}

document.getElementById("addCatalogBtn").addEventListener("click", () => {
  document.getElementById("catalogForm").reset();
  openModal("catalogModal");
});

document.getElementById("catalogForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("catNameInput").value.trim();
  if (!name) {
    showToast("Қызмет атауын енгізіңіз");
    return;
  }
  const nextId = state.catalog.length ? Math.max(...state.catalog.map(c => c.id)) + 1 : 1;
  state.catalog.push({
    id: nextId,
    name,
    category: document.getElementById("catCategoryInput").value,
    price: Number(document.getElementById("catPriceInput").value),
    unit: document.getElementById("catUnitInput").value.trim() || "ай",
    desc: document.getElementById("catDescInput").value.trim()
  });
  saveState();
  closeModal("catalogModal");
  renderAll();
  showToast("Жаңа қызмет каталогқа қосылды");
});

// Калькулятор
// Тізімді жаңартқанда бұрынғы таңдау сақталады
function setOptions(id, html) {
  const select = document.getElementById(id);
  const prev = select.value;
  select.innerHTML = html;
  if ([...select.options].some(o => o.value === prev)) select.value = prev;
}

function populateSelects() {
  const clientOpts = state.clients.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  const serviceOpts = state.catalog.map(s => `<option value="${s.id}">${escapeHtml(s.name)} — ${formatMoney(s.price)}</option>`).join("");
  setOptions("orderClientInput", clientOpts);
  setOptions("calcClient", clientOpts);
  setOptions("orderServiceInput", serviceOpts);
  setOptions("calcService", serviceOpts);
}

function updateCalc() {
  const svc = getService(document.getElementById("calcService").value);
  const qty = Math.max(1, Math.floor(Number(document.getElementById("calcQty").value || 1)));
  const extra = Math.max(0, Number(document.getElementById("calcExtra").value || 0));
  const discPct = Math.min(100, Math.max(0, Number(document.getElementById("calcDiscount").value || 0)));

  const base = svc ? svc.price * qty : 0;
  const discVal = Math.round(((base + extra) * discPct) / 100);
  const total = Math.max(0, base + extra - discVal);

  document.getElementById("calcBase").textContent = formatMoney(base);
  document.getElementById("calcExtraOut").textContent = formatMoney(extra);
  document.getElementById("calcDiscountOut").textContent = "-" + formatMoney(discVal);
  document.getElementById("calcTotal").textContent = formatMoney(total);
  return { svc, qty, total };
}

["calcService", "calcQty", "calcExtra", "calcDiscount"].forEach(id => {
  document.getElementById(id).addEventListener("input", updateCalc);
});

document.getElementById("calcCreateOrderBtn").addEventListener("click", () => {
  const { svc, qty, total } = updateCalc();
  const clientId = Number(document.getElementById("calcClient").value);
  if (!svc || !clientId) {
    showToast("Алдымен қызмет пен клиентті таңдаңыз");
    return;
  }
  const nextId = state.orders.length ? Math.max(...state.orders.map(o => o.id)) + 1 : 101;
  state.orders.push({
    id: nextId,
    date: todayLocal(),
    clientId,
    serviceId: svc.id,
    qty,
    amount: total,
    status: "Жаңа"
  });
  saveState();
  renderAll();
  showToast(`Есеп бойынша тапсырыс #${nextId} құрылды`);
  switchTab("orders");
});

// Демо-деректерді қалпына келтіру
document.getElementById("resetDemoBtn").addEventListener("click", () => {
  if (!confirm("Барлық өзгеріс өшіп, демо-деректер қайта жүктеледі. Жалғастыру керек пе?")) return;
  state = JSON.parse(JSON.stringify(DEFAULT_DATA));
  saveState();
  renderAll();
  showToast("Демо-деректер қалпына келтірілді");
});

function renderAll() {
  populateSelects();
  renderDashboard();
  renderOrders();
  renderClients();
  renderCatalog();
  updateCalc();
}

renderAll();
