const initial = [['a','b','c'], ['d'], ['e']];
export function move(stacks, action) {
  const remaining = stacks.map(stack => [...stack]);
  const collected = remaining.map(stack => action >= 3 ? stack.pop() : stack.shift());
  if (action === 2 || action === 4) collected.reverse();
  // Stable sorting puts the newly formed stack first among equal heights.
  return [collected, ...remaining.filter(stack => stack.length)].sort((a,b) => b.length-a.length);
}
export function orbit(action) {
  const signature = stacks => JSON.stringify(action ? stacks : stacks.map(stack => stack.length));
  const frames = [initial];
  let next = move(initial, action);
  while (signature(next) !== signature(initial)) {
    frames.push(next);
    next = move(next, action);
  }
  return [...frames, next];
}
function mount(root) {
  const select = root.querySelector('select');
  const board = root.querySelector('[data-board]');
  const play = root.querySelector('[data-play]');
  const cards = new Map(initial.flat().map(label => {
    const cell = document.createElement('span');
    cell.style.cssText = 'position:absolute;bottom:0;left:0;width:2.55rem;height:2.55rem;display:grid;place-items:center;border:2px solid var(--link);background:var(--surface);color:var(--foreground);border-radius:.3rem;font-weight:bold';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cell.style.transition = 'transform 550ms ease-in-out';
    board.append(cell);
    return [label,cell];
  }));
  let frames, step, timer;
  function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; }
  function render() {
    const action = select.selectedIndex;
    const stacks = frames[step];
    stacks.forEach((stack,x) => stack.forEach((label,y) => {
      const cell = cards.get(label);
      cell.textContent = action ? label : '';
      cell.style.transform = 'translate('+3*x+'rem,'+(-3*y)+'rem)';
    }));
    root.querySelector('[data-step]').textContent = 'Move '+step+' of '+(frames.length-1)+' · Stack heights '+stacks.map(stack=>stack.length).join(', ')+(step===frames.length-1?' · Starting configuration restored.':'');
  }
  function reset() {
    stop();
    const action = select.selectedIndex;
    frames = orbit(action); step = 0;
    root.querySelector('[data-rule]').textContent = action
      ? 'Take the '+(action>=3?'top':'bottom')+' card from each stack, going left to right. Place those cards in the new stack from '+([2,4].includes(action)?'top to bottom.':'bottom to top.')
      : 'Take one card from each stack to form a new stack. Only the heights are recorded.';
    render();
  }
  function advance() { step = (step+1)%frames.length; render(); if(step===frames.length-1) stop(); }
  select.onchange = reset;
  root.querySelector('[data-next]').onclick = () => { stop(); advance(); };
  root.querySelector('[data-prev]').onclick = () => { stop(); step=(step+frames.length-1)%frames.length; render(); };
  play.onclick = () => {
    if(timer) return stop();
    if(step===frames.length-1) { step=0; render(); }
    play.textContent='Pause'; timer=setInterval(advance,1100);
  };
  reset();
}
if (typeof document !== 'undefined') mount(document.querySelector('#solitaire-show'));
