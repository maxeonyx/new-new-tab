const GIST_URL = "https://api.github.com/gists/fa60371050c93cc141fc0b2086bec30f";

const nav = document.querySelector("nav");
const navTools = [...nav.children];
const main = document.querySelector("main");

let profile = localStorage.getItem("profile");
let profiles = [];
let currentTab = null;
let appData = JSON.parse(localStorage.getItem("app_data"));

function element(tag, className, ...children) {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children);
  return el;
}

// [{ name, ...value }] for each entry; a value's own `name` wins over its key.
function named(entries) {
  return Object.keys(entries ?? {}).map(name => ({ name, ...entries[name] }));
}

function bookmark({ name, link, image }) {
  const img = element("div", "img");
  img.style.backgroundImage = `url(${image})`;
  const a = element("a", "bookmark", img, element("div", "title", name));
  if (link !== undefined) a.href = link;
  return a;
}

function profileButton(name) {
  const button = element("div", "bookmark", element("div", "img"), element("div", "title", name));
  button.addEventListener("click", () => setProfile(name));
  return button;
}

function render() {
  const tabs = named(appData?.tabs).map(({ name, items }) => {
    const button = element("div", "tab", name);
    button.addEventListener("click", () => {
      currentTab = name;
      showCurrent();
    });
    return { name, button, content: element("div", "tab-content", ...named(items).map(bookmark)) };
  });
  const picker = element("div", "tab-content", ...profiles.map(profileButton));

  function showCurrent() {
    for (const { name, button, content } of tabs) {
      button.classList.toggle("selected", name === currentTab);
      content.style.display = name === currentTab ? "" : "none";
    }
    picker.style.display = profile === null ? "" : "none";
  }

  const background = appData?.background_image ?? "";
  document.body.style.backgroundImage = background === "" ? "" : `url(${background})`;
  nav.replaceChildren(...tabs.map(tab => tab.button), ...navTools);
  main.replaceChildren(...tabs.map(tab => tab.content), picker);
  showCurrent();
}

async function fetchProfiles() {
  const response = await fetch(GIST_URL);
  const { files } = await response.json();
  const parsed = {};
  for (const [filename, file] of Object.entries(files)) {
    try {
      parsed[filename] = JSON.parse(file.content);
    } catch {
      console.log("Failed to parse " + filename);
    }
  }
  return parsed;
}

function selectFirstTab() {
  currentTab ??= Object.keys(appData?.tabs ?? {})[0] ?? null;
}

async function reload() {
  const files = await fetchProfiles();
  profiles = Object.keys(files);
  appData = files[profile] ?? null;
  if (appData !== null) localStorage.setItem("app_data", JSON.stringify(appData));
  selectFirstTab();
  render();
}

async function setProfile(name) {
  profile = name;
  localStorage.setItem("profile", profile);
  render();
  await reload();
}

nav.querySelector(".refresh").addEventListener("click", reload);
selectFirstTab();
render();
