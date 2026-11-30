/** Terminal easter egg: press "/" (or the >_ button). */
import { profile, projects, awards, terminal as copy } from '../content';

interface TerminalDeps {
  scrollTo: (hash: string) => void;
  copyEmail: () => Promise<void>;
  onOpenChange?: (open: boolean) => void;
}

const COMMANDS: [string, string][] = [
  ['help', 'list commands'],
  ['whoami', 'short bio'],
  ['projects', 'list projects (Enter jumps to them)'],
  ['awards', 'count + list'],
  ['hire-me', 'copy my email'],
  ['resume', 'open the résumé PDF'],
  ['sudo coffee', '???'],
  ['clear', 'clear the screen'],
  ['exit', 'close (or press Esc)'],
];

const isTyping = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
};

export function initTerminal(deps: TerminalDeps) {
  const root = document.querySelector<HTMLElement>('.term')!;
  const out = root.querySelector<HTMLElement>('.term__out')!;
  const form = root.querySelector<HTMLFormElement>('.term__form')!;
  const input = root.querySelector<HTMLInputElement>('.term__input')!;
  const closeBtn = root.querySelector<HTMLButtonElement>('.term__close')!;
  const openBtn = document.querySelector<HTMLButtonElement>('.term-btn')!;
  out.setAttribute('data-lenis-prevent', '');

  const history: string[] = [];
  let hIdx = 0;
  let pending: (() => void) | null = null;
  let lastFocus: HTMLElement | null = null;
  let greeted = false;

  const print = (text: string, cls = '') => {
    const line = document.createElement('div');
    if (cls) line.className = cls;
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };

  function open() {
    if (!root.hidden) return;
    lastFocus = document.activeElement as HTMLElement;
    root.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      print(copy.welcome, 't-dim');
      greeted = true;
    }
    deps.onOpenChange?.(true);
    input.focus();
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    pending = null;
    deps.onOpenChange?.(false);
    (lastFocus && document.contains(lastFocus) ? lastFocus : openBtn).focus();
  }

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!cmd) {
      if (pending) {
        const p = pending;
        pending = null;
        p();
      }
      return;
    }
    print(`→ ${raw}`, 't-cmd');
    pending = null;
    switch (cmd) {
      case 'help':
        COMMANDS.forEach(([c, d]) => print(`  ${c.padEnd(13)}${d}`));
        break;
      case 'whoami':
        print(profile.bio);
        break;
      case 'projects':
        projects.forEach((p, i) => print(`  ${String(i + 1).padStart(2, '0')}  ${p.title}${p.badge ? `  [${p.badge}]` : ''}`));
        print(copy.projectsPrompt, 't-dim');
        pending = () => {
          close();
          deps.scrollTo('#work');
        };
        break;
      case 'awards':
        print(`${awards.length} awards:`, 't-hot');
        awards.forEach((a) => print(`  ✦ ${a.title} — ${a.event} (${a.date})`));
        break;
      case 'hire-me':
        deps.copyEmail().then(() => {
          print(copy.hireMe);
          print(`  ${profile.email}`, 't-hot');
        });
        break;
      case 'resume':
        print('opening résumé…', 't-dim');
        window.open(profile.resume, '_blank', 'noopener');
        break;
      case 'sudo coffee':
        print(copy.coffee);
        break;
      case 'clear':
        out.textContent = '';
        break;
      case 'exit':
        close();
        break;
      default:
        if (cmd.startsWith('sudo')) print('permission granted… just kidding. try `sudo coffee`.');
        else print(`${copy.notFound}${cmd} — try \`help\``, 't-hot');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    if (v.trim()) {
      history.push(v);
      hIdx = history.length;
    }
    input.value = '';
    run(v);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      hIdx = Math.max(0, hIdx - 1);
      input.value = history[hIdx] ?? '';
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      hIdx = Math.min(history.length, hIdx + 1);
      input.value = history[hIdx] ?? '';
    }
  });

  // Focus trap: close button ↔ input.
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      (document.activeElement === input ? closeBtn : input).focus();
    }
  });

  openBtn.setAttribute('aria-expanded', 'false');
  openBtn.addEventListener('click', () => (root.hidden ? open() : close()));
  closeBtn.addEventListener('click', close);

  window.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTyping(e.target) || !root.hidden) return;
    if (document.querySelector('.lightbox:not([hidden])')) return;
    e.preventDefault();
    open();
  });
}
