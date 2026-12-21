/* ---------- Language ---------- */
const saved = localStorage.getItem("lang");
const initial = saved || ((navigator.language || "fr").toLowerCase().startsWith("en") ? "en" : "fr");
function setLang(l){
  document.body.dataset.lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll("[data-set-lang]").forEach(b => b.classList.toggle("active", b.dataset.setLang === l));
  try{ localStorage.setItem("lang", l); }catch(e){}
  renderEvents();
  renderPay();
}
document.querySelectorAll("[data-set-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.setLang)));
document.querySelectorAll(".nav nav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Events (add your real events + photos here) ----------
   Put photos in the /images folder and list them below.
   "media" can be a photo ("images/mariage1.jpg") or a video ("images/video1.mp4").
   When "media" is empty, a nice placeholder icon is shown.            */
const EVENTS = [
  { icon:"💍", fr:{t:"Mariage", d:"Un grand buffet indien et africain pour célébrer l’union de deux familles."}, en:{t:"Wedding", d:"A large Indian and African buffet celebrating the union of two families."}, tag:"2025", media:"" },
  { icon:"🎂", fr:{t:"Anniversaire", d:"Des plats colorés partagés entre amis et famille."}, en:{t:"Birthday", d:"Colourful dishes shared between friends and family."}, tag:"2025", media:"" },
  { icon:"🤝", fr:{t:"Réunion associative", d:"Un repas convivial pour réunir toute la communauté."}, en:{t:"Community gathering", d:"A friendly meal bringing the whole community together."}, tag:"2025", media:"" },
  { icon:"🥘", fr:{t:"Repas solidaire", d:"Les bénéfices ont aidé des familles à payer leur loyer."}, en:{t:"Charity meal", d:"Proceeds helped families pay their rent."}, tag:"2026", media:"" }
];
function mediaHTML(ev){
  if(!ev.media) return ev.icon;
  if(/\.(mp4|webm|mov)$/i.test(ev.media)) return `<video src="${ev.media}" controls preload="metadata" playsinline></video>`;
  return `<img src="${ev.media}" alt="" loading="lazy">`;
}
function renderEvents(){
  const l = document.body.dataset.lang || "fr";
  document.getElementById("eventGrid").innerHTML = EVENTS.map(ev =>
    `<article class="ev"><div class="ph">${mediaHTML(ev)}</div>
      <div class="txt"><small>${ev.tag}</small><h3>${ev[l].t}</h3><p>${ev[l].d}</p></div></article>`).join("");
}

/* ---------- Donation info ---------- */
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderPay(){
  const c = window.SITE_CONFIG || {}, l = document.body.dataset.lang || "fr";
  let h = "";
  if(c.DONATION_LINK && /^https:\/\//.test(c.DONATION_LINK))
    h += `<p><a class="btn" style="color:#fff;border-color:#fff" href="${esc(c.DONATION_LINK)}" target="_blank" rel="noopener">${l==="fr"?"Donner en ligne":"Donate online"}</a></p>`;
  if(c.IBAN)
    h += `<p style="margin-top:12px">${l==="fr"?"Virement":"Bank transfer"} – ${esc(c.IBAN_HOLDER||"")}<br><strong>${esc(c.IBAN)}</strong></p>`;
  document.getElementById("payInfo").innerHTML = h;
}

/* ---------- Amount buttons ---------- */
document.querySelectorAll(".amounts button").forEach(b => b.addEventListener("click", () => {
  const f = b.closest("form");
  f.amount.value = b.dataset.amt;
  f.querySelectorAll(".amounts button").forEach(x => x.classList.toggle("on", x === b));
}));

/* ---------- Supabase forms ---------- */
const cfg = window.SITE_CONFIG || {};
const sb = (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

const MSG = {
  fr:{ok:"Merci ! Votre message a bien été envoyé. 💛", err:"Une erreur est survenue. Écrivez-nous à lesasepices@gmail.com.", off:"Le formulaire n’est pas encore activé. Écrivez-nous à lesasepices@gmail.com.", wait:"Envoi…"},
  en:{ok:"Thank you! Your message has been sent. 💛", err:"Something went wrong. Please email us at lesasepices@gmail.com.", off:"The form is not active yet. Please email us at lesasepices@gmail.com.", wait:"Sending…"}
};
document.querySelectorAll("form[data-table]").forEach(form => {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const l = document.body.dataset.lang || "fr", st = form.querySelector(".status");
    const data = Object.fromEntries(new FormData(form).entries());
    if(data.website) return;            // honeypot: bots fill this hidden field
    delete data.website;
    st.className = "status";
    if(!sb){ st.textContent = MSG[l].off; st.classList.add("err"); return; }
    if(data.amount) data.amount = Number(data.amount);
    data.lang = l;
    st.textContent = MSG[l].wait;
    const { error } = await sb.from(form.dataset.table).insert(data);
    if(error){ console.error(error); st.textContent = MSG[l].err; st.classList.add("err"); }
    else { st.textContent = MSG[l].ok; st.classList.add("ok"); form.reset(); form.querySelectorAll(".amounts .on").forEach(x=>x.classList.remove("on")); }
  });
});

setLang(initial);
