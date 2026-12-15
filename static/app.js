// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Coffee Rating page
const list = document.getElementById("items");
const message = document.getElementById("message");
let items = [];

const DESCRIPTIONS = {
  "Filter Kaapi": "South Indian coffee with chicory, brewed in a steel filter and mixed with hot milk.",
  "Espresso": "A small, strong shot made by pushing hot water through finely ground coffee.",
  "Cappuccino": "Espresso with steamed milk and a thick layer of milk foam.",
  "Cold Brew": "Coffee steeped in cold water for many hours: smooth and less bitter.",
  "Cafe Mocha": "Espresso, chocolate and steamed milk.",
  "Iced Latte": "Espresso and cold milk over ice.",
};

function iconFor(name) {
  return "/static/icons/" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".svg";
}

function showError(text) {
  message.textContent = text;
  message.className = text ? "error" : "";
}

function render() {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  list.replaceChildren();
  sorted.forEach((item, index) => {
    const li = document.createElement("li");
    if (index === 0 && item.votes > 0) li.className = "leader";

    const img = document.createElement("img");
    img.src = iconFor(item.name);
    img.alt = "";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = item.name;
    const desc = DESCRIPTIONS[item.name];
    if (desc) {
      const small = document.createElement("small");
      small.textContent = desc;
      name.append(small);
    }

    const votes = document.createElement("span");
    votes.className = "votes";
    votes.textContent = item.votes + (item.votes === 1 ? " vote" : " votes");

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Vote";
    button.setAttribute("aria-label", "Vote for " + item.name);
    button.addEventListener("click", () => vote(item.id));

    li.append(img, name, votes, button);
    list.append(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");
  if (!result.ok) return showError(errorText(result.data));
  showError("");
  items = result.data;
  render();
}

async function vote(id) {
  const result = await api("POST", "/items/" + id + "/vote");
  if (!result.ok) return showError(errorText(result.data));
  showError("");
  items = items.map((i) => (i.id === result.data.id ? result.data : i));
  render();
}

loadItems();
