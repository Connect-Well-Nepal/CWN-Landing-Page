(() => {
  const form = document.querySelector('#prep-list');
  const boxes = [...form.querySelectorAll('input[type=checkbox]')];
  const count = document.querySelector('#prep-count');
  const note = document.querySelector('#storage-note');
  const key = 'cwn-checklist.v1';
  const checked = () => boxes.filter(box => box.checked).map(box => box.value);
  const update = () => { count.textContent = `${checked().length} of ${boxes.length} ready`; };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) boxes.forEach(box => { box.checked = saved.includes(box.value); });
    note.textContent = 'Saved in this browser. No account needed.';
  } catch { note.textContent = 'Progress may not be saved in this browser.'; }
  const save = () => {
    update();
    try { localStorage.setItem(key, JSON.stringify(checked())); }
    catch { note.textContent = 'Progress may not be saved in this browser.'; }
  };
  form.addEventListener('change', save);
  form.addEventListener('reset', event => {
    event.preventDefault();
    boxes.forEach(box => { box.checked = false; });
    save();
  });
  update();
})();
