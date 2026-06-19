// ============================================
// TECHFEST — UI interactions (non-3D)
// ============================================

// Register form (front-end demo only)
const form = document.getElementById('registerForm');
const status = document.getElementById('formStatus');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = 'NODE CONNECTED — confirmation incoming.';
    form.reset();
  });
}

// Smooth-scroll for in-page nav links (native CSS scroll-behavior is intentionally
// left off so the 3D camera glide — not the browser's native smooth scroll — drives motion;
// this listener provides an equivalent eased scroll for anchor clicks only)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Event card hover -> subtle highlight (purely CSS-driven, this just ensures
// keyboard focus gets the same treatment as mouse hover for accessibility)
document.querySelectorAll('.event-card').forEach((card) => {
  card.setAttribute('tabindex', '0');
});
