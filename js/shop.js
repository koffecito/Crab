/*
#---------
# WALLET
#---------
*/
const SHOP_TABS = { hero: "Герои", hat: "Шапки", trail: "Следы" };
let shopTab = "hero", asked = "", deal = null;

function coinTag(text) {
  const tag = document.createElement("span");
  tag.className = "coins";
  tag.append(Object.assign(new Image(), { src: iconURL("money"), alt: "" }), String(text));
  return tag;
}

function showWallet() {
  document.querySelector("#wallet").replaceChildren(coinTag(wallet.coins));
}

const worn = kind => kind === "hero" ? skin : wallet[kind];
/*
#---------
# SHOP
#---------
*/
function wear(kind, id) {
  if (kind === "hero") chooseSkin(id);
  else {
    wallet[kind] = id;
    store();
    refreshLook();
  }
}

function pressGood(kind, id) {
  const key = kind + ":" + id;
  asked = "";
  if (owns(kind, id)) wear(kind, id);
  else if (wallet.coins < GOODS[kind][id].price) asked = key;
  else askBuy(kind, id);
  showShop();
}

function askBuy(kind, id) {
  const good = GOODS[kind][id];
  deal = { kind, id };
  document.querySelector("#buyPicture").replaceChildren(itemPicture(kind, id));
  document.querySelector("#buyName").textContent = good.name;
  document.querySelector("#buyPrice").replaceChildren(coinTag(good.price));
  document.querySelector("#buy").classList.remove("hidden");
}

function closeBuy() {
  deal = null;
  document.querySelector("#buy").classList.add("hidden");
}

document.querySelector("#buyYes").onclick = () => {
  if (!deal) return;
  const { kind, id } = deal;
  closeBuy();
  if (buy(kind, id)) {
    Sound.play("win");
    wear(kind, id);
  }
  showShop();
};
document.querySelector("#buyNo").onclick = closeBuy;
addEventListener("keydown", e => {
  if (e.code !== "Escape" || !deal) return;
  e.stopImmediatePropagation();
  closeBuy();
}, true);

function goodLabel(kind, id) {
  const key = kind + ":" + id, price = GOODS[kind][id].price;
  if (worn(kind) === id) return "Выбрано";
  if (owns(kind, id)) return "Надеть";
  if (asked === key) return "Ещё " + (price - wallet.coins);
  return coinTag(price);
}

function showShop() {
  showWallet();
  document.querySelectorAll("#shopTabs button").forEach(b => b.classList.toggle("sel", b.dataset.tab === shopTab));
  document.querySelector("#goods").replaceChildren(...Object.entries(GOODS[shopTab]).map(([id, good]) => {
    const button = document.createElement("button"), label = document.createElement("em"), kind = shopTab;
    button.type = "button";
    button.classList.toggle("sel", worn(kind) === id);
    button.classList.toggle("locked", !owns(kind, id));
    label.append(goodLabel(kind, id));
    button.append(itemPicture(kind, id), Object.assign(document.createElement("small"), { textContent: good.name }), label);
    button.onclick = () => pressGood(kind, id);
    return button;
  }));
}

for (const [id, name] of Object.entries(SHOP_TABS)) {
  const button = Object.assign(document.createElement("button"), { type: "button", textContent: name });
  button.dataset.tab = id;
  button.onclick = () => {
    shopTab = id;
    document.querySelector(".menu main").scrollTop = 0;
    asked = "";
    showShop();
  };
  document.querySelector("#shopTabs").append(button);
}
/*
#---------
# AWARDS
#---------
*/
function showAwards() {
  showWallet();
  const share = a => record.done[a.id] ? -1 : Math.min(1, (a.value(record, {}) || 0) / a.goal);
  const got = AWARDS.filter(a => record.done[a.id]).length;
  document.querySelector("#awardCount").textContent = "Получено " + got + " из " + AWARDS.length;
  document.querySelector("#awards").replaceChildren(...[...AWARDS].sort((a, b) => share(b) - share(a)).map(a => {
    const done = Boolean(record.done[a.id]), now = done ? a.goal : Math.floor(Math.min(a.goal, a.value(record, {}) || 0));
    const card = document.createElement("article"), info = document.createElement("div"), bar = document.createElement("i");
    card.classList.toggle("done", done);
    bar.style.setProperty("--p", now / a.goal);
    info.append(
      Object.assign(document.createElement("b"), { textContent: a.name }),
      Object.assign(document.createElement("small"), { textContent: a.text + (a.goal > 1 && !done ? " " + now + "/" + a.goal : "") }),
      bar
    );
    card.append(Object.assign(new Image(), { src: iconURL("badge"), alt: "" }), info, coinTag("+" + a.reward));
    return card;
  }));
}
/*
#---------
# TOAST
#---------
*/
let toastUntil = 0;

function toastFrame(now) {
  if (now < toastUntil) return;
  const box = document.querySelector("#toast"), a = news.shift();
  box.classList.toggle("show", Boolean(a));
  if (!a) return;
  toastUntil = now + 3200;
  const text = document.createElement("div");
  text.append(
    Object.assign(document.createElement("small"), { textContent: "Достижение!" }),
    Object.assign(document.createElement("b"), { textContent: a.name })
  );
  box.replaceChildren(Object.assign(new Image(), { src: iconURL("badge"), alt: "" }), text, coinTag("+" + a.reward));
  Sound.play("award");
  if (page === "awards" && mode === "menu") showAwards();
  if (mode === "menu") showWallet();
}
