const perfumes = [
  { name: 'Nuit', notes: 'Smoke · Iris · Cedar', desc: 'Dark iris wrapped in cedar smoke. The first one to reach for after dark.', price: 185 },
  { name: 'Obsidienne', notes: 'Black pepper · Oud · Amber', desc: 'Warm and dry, with a spice that stays on the skin all evening.', price: 195 },
  { name: 'Cendre', notes: 'Vetiver · Ash · Musk', desc: 'Quiet and clean, like a cold room after the fire has gone out.', price: 175 },
  { name: 'Velours', notes: 'Rose · Plum · Tonka', desc: 'Soft rose and plum on a sweet, velvety base.', price: 190 },
  { name: 'Minuit', notes: 'Tobacco · Fig · Sandalwood', desc: 'Fig leaf and tobacco, close and slow. Made for long dinners.', price: 200 },
];

const picker = document.getElementById('picker');
const nameEl = document.getElementById('name');
const descEl = document.getElementById('desc');
const notesEl = document.getElementById('notes-label');
const priceEl = document.getElementById('price');
const bagCount = document.querySelector('#bag span');
let bag = 0;

perfumes.forEach((p, i) => {
  const btn = document.createElement('button');
  btn.innerHTML = `<span>${p.name}</span><small>${String(i + 1).padStart(2, '0')}</small>`;
  btn.addEventListener('click', () => show(i));
  picker.appendChild(btn);
});

function show(i) {
  const p = perfumes[i];
  [...picker.children].forEach((b, j) => b.classList.toggle('on', j === i));
  nameEl.textContent = p.name;
  notesEl.textContent = p.notes;
  descEl.textContent = p.desc;
  priceEl.textContent = `$${p.price} · 100 ml`;
}

document.getElementById('add').addEventListener('click', () => {
  bag += 1;
  bagCount.textContent = bag;
});

document.getElementById('letters').addEventListener('submit', e => {
  e.preventDefault();
  e.target.hidden = true;
  document.getElementById('thanks').hidden = false;
});

show(0);
