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
const captions = ["Trefoil knot", "Lemniscate", "Wave ring"];
let index = 0;
function cycle(direction) {
  index = (index + direction + captions.length) % captions.length;
  document.querySelector("#shape").src =
    "assets/field-" + (index + 1) + ".webp";
  document.querySelector("#fig").textContent = "Fig. 0" + (index + 1);
  document.querySelector("#caption").textContent = captions[index];
}
document.querySelector(".prev").onclick = () => cycle(-1);
document.querySelector(".next").onclick = () => cycle(1);
document.querySelector("figcaption").hidden = false;
