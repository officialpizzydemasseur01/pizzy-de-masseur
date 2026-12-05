// Pizzy De Masseur — update the WhatsApp number before publishing.
const WHATSAPP_NUMBER = "2348095217988"; // WhatsApp concierge line.
const BOOKING_MESSAGE = "Hello Pizzy De Masseur, I would like to enquire about a private mobile massage concierge appointment.";

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(BOOKING_MESSAGE)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
toggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "×" : "☰";
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  toggle?.setAttribute("aria-expanded", "false");
  if (toggle) toggle.textContent = "☰";
}));
document.getElementById("year").textContent = new Date().getFullYear();
