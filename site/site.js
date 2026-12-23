const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => {
  const open = !nav.classList.contains("open");
  toggleMenu(open);
  if (open) nav.querySelector("a").focus();
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) toggleMenu(false);
});
const figures = [
  ["wave", "Wave ring"],
  ["trefoil", "Trefoil knot"],
  ["lemniscate", "Lemniscate"],
];
let index = 0;
function cycle(direction) {
  index = (index + direction + figures.length) % figures.length;
  document.querySelector("#shape").src =
    "assets/" + figures[index][0] + ".webp";
  document.querySelector("#fig").textContent = "Fig. 0" + (index + 1);
  document.querySelector("#caption").textContent = figures[index][1];
}
document.querySelector(".prev").onclick = () => cycle(-1);
document.querySelector(".next").onclick = () => cycle(1);
document.querySelector("figcaption").hidden = false;

// A short delay keeps a quick mouse click from toggling the hover preview twice.
document.querySelectorAll(".preview").forEach((button) => {
  let hoverTimer;
  let temporary = false;
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || button.ariaPressed === "true") return;
    hoverTimer = setTimeout(() => {
      temporary = true;
      button.ariaPressed = "true";
    }, 140);
  });
  button.addEventListener("pointerleave", () => {
    clearTimeout(hoverTimer);
    if (temporary) button.ariaPressed = "false";
    temporary = false;
  });
  button.addEventListener("click", () => {
    clearTimeout(hoverTimer);
    temporary = false;
    button.ariaPressed = String(button.ariaPressed !== "true");
  });
});
