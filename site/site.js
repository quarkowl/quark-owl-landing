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

const motion = document.querySelector(".motion");
motion.hidden = false;
motion.onclick = () => {
  const paused = document.querySelector(".visual").classList.toggle("paused");
  motion.setAttribute(
    "aria-label",
    paused ? "Resume background motion" : "Pause background motion",
  );
};

const gallery = document.querySelector("#gallery");
const slides = [...document.querySelectorAll(".shots img")];
const showSlide = (index) => {
  const next = slides[index];
  const image = gallery.querySelector("img");
  image.src = next.src;
  image.alt = next.alt;
  gallery.querySelector("h2").textContent = next
    .closest("article")
    .querySelector("h3").textContent;
  gallery.querySelector("p").textContent =
    index + 1 + " / " + slides.length + " · " + next.alt;
};
if (gallery.showModal) {
  let active = 0;
  const go = (direction) => {
    active = (active + direction + slides.length) % slides.length;
    showSlide(active);
  };
  document.querySelectorAll(".preview").forEach((link) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      active = slides.indexOf(link.querySelector(".shots img"));
      showSlide(active);
      gallery.showModal();
    });
  });
  gallery.querySelector(".back").onclick = () => go(-1);
  gallery.querySelector(".forward").onclick = () => go(1);
  gallery.querySelector(".close").onclick = () => gallery.close();
  gallery.addEventListener("click", (event) => {
    if (event.target === gallery) gallery.close();
  });
  gallery.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  });
}
