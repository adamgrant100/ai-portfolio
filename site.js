// Match the sidebar to the actual linked headings, including nested evidence.
const entries = Array.from(document.querySelectorAll('.module-sidebar nav a'), link =>
  ({ link, section: document.getElementById(link.hash.slice(1)) })
).filter(item => item.section);
if (entries.length) {
  let scheduled = false, current;
  function updateSection() {
    scheduled = false;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const item = atEnd ? entries[entries.length - 1] :
      entries.filter(entry => entry.section.getBoundingClientRect().top <= Math.max(85, innerHeight * .2)).pop() || entries[0];
    if (item === current) return;
    current = item;
    entries.forEach(({ link }) => {
      const active = link === item.link;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queueSection() {
    if (!scheduled) requestAnimationFrame(updateSection);
    scheduled = true;
  }
  ['scroll', 'resize', 'load', 'hashchange'].forEach(event =>
    window.addEventListener(event, queueSection, { passive: true }));
  updateSection();
}

// The two simplified parses have the same words and a different attachment.
const reading = document.querySelector('.reading');
if (reading) {
  const choices = reading.querySelector('.choices');
  const buttons = choices.querySelectorAll('button');
  choices.hidden = false;
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const dog = index === 1;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    reading.classList.toggle('dog', dog);
    const label = reading.querySelector('#nested-label');
    label.textContent = dog ? 'NP' : 'VP';
    label.setAttribute('x', dog ? 259 : 155);
    reading.querySelector('#nested-box').setAttribute('x', dog ? 238 : 134);
    reading.querySelector('#reading-note').textContent = dog
      ? 'The telescope identifies which dog the man saw. The orange branch joins the noun phrase.'
      : 'The man uses the telescope to see. The orange branch joins the verb phrase.';
  }));
}
