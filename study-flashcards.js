(() => {
  const id = name => document.getElementById(name);
  const form = id('bramble-flash-form');
  const flash = id('bramble-flash-card');
  const controls = id('bramble-flash-controls');
  const key = 'fawn-bramble-flashcards';
  let cards = [];
  let index = 0;
  let flipped = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) cards = saved.filter(card => typeof card?.front === 'string' && typeof card.back === 'string');
  } catch {}
  function paint(saved = true) {
    flash.hidden = controls.hidden = !cards.length;
    const count = cards.length ? (index + 1) + ' of ' + cards.length : 'No flashcards yet.';
    id('bramble-flash-count').textContent = count + (saved ? '' : ' Changes could not be saved in this browser.');
    id('bramble-flash-prev').disabled = id('bramble-flash-next').disabled = cards.length < 2;
    flash.textContent = flipped ? cards[index]?.back ?? '' : cards[index]?.front ?? '';
    flash.setAttribute('aria-label', (flipped ? 'Answer. ' : 'Question. ') + flash.textContent + ' Activate to flip.');
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(cards)); paint(); }
    catch { paint(false); }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const front = form.elements.front.value.trim();
    const back = form.elements.back.value.trim();
    if (!front || !back) return;
    cards.push({front,back});
    index = cards.length - 1;
    flipped = false;
    form.reset();
    save();
    flash.focus();
  });
  flash.addEventListener('click', () => { flipped = !flipped; paint(); });
  for (const [direction, step] of [['prev',-1],['next',1]]) {
    id('bramble-flash-' + direction).addEventListener('click', () => {
      index = (index + step + cards.length) % cards.length;
      flipped = false;
      paint();
    });
  }
  id('bramble-flash-delete').addEventListener('click', () => {
    cards.splice(index,1);
    index = Math.max(0,Math.min(index,cards.length-1));
    flipped = false;
    save();
    (cards.length ? flash : form.elements.front).focus();
  });
  paint();


})();
