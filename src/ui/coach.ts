import type { Action, Bindings } from '../controllers/bindings';
import type { GameConfig } from '../core/types';
import { TUTORIAL_STEPS, type StepId, type Tutorial } from '../session/tutorial';

const get = (id: string) => document.getElementById(id)!;

/** {action} becomes that action's key. Phone texts name the button on the screen. */
interface Lesson { title: string; keys: string; touch: string }

function lessons(c: GameConfig): Record<StepId, Lesson> {
  const knots = Math.round(c.combat.ram.minSpeed * 1.944);
  return {
    drive: { title: 'Take the wheel', keys: 'Hold {ahead} to go. Steer with {left} and {right}. {back} brakes and reverses.', touch: 'Push the left side of the screen forward to go, and lean your thumb to steer. Pull back to reverse.' },
    drift: { title: 'Drift for a boost', keys: 'At speed, hold {drift} while turning. When the bar passes the line, let go.', touch: 'At speed, hold **Drift** while turning. When the bar passes the line, let go.' },
    fire: { title: 'Sink the target', keys: 'Point the bow at it and hold {fire}. Aim is helped a little inside the orange ring.', touch: 'Point the bow at it and hold **Fire**. Aim is helped a little inside the orange ring.' },
    dive: { title: 'Dive', keys: 'Hold {dive} in deep water. Shells and rams pass over you, but you cannot shoot.', touch: 'Hold **Dive** in deep water. Shells and rams pass over you, but you cannot shoot.' },
    surface: { title: 'Come up under them', keys: `Dive, steer under the target, and let go of {dive} just before you reach it. You need ${c.dive.foamWarningTime} s to come up.`, touch: `Dive, steer under the target, and let go just before you reach it. You need ${c.dive.foamWarningTime} s to come up.` },
    ram: { title: 'Ram it', keys: `Hit the target at full speed. Below ${knots} knots a ram does nothing.`, touch: `Hit the target at full speed. Below ${knots} knots a ram does nothing.` },
    crate: { title: 'Grab a crate', keys: 'Drive into the floating crate. The picture above it shows what is inside.', touch: 'Drive into the floating crate. The picture above it shows what is inside.' },
    torpedo: { title: 'Fire the torpedo', keys: 'It runs straight and hits divers too. Line up and press {item}.', touch: 'It runs straight and hits divers too. Line up and tap the torpedo button.' },
  };
}

/** Fills an element with text, keys as key caps and **words** in bold. */
export function writeKeys(e: HTMLElement, text: string, bindings: Bindings): void {
  e.replaceChildren(...text.split(/(\{\w+\}|\*\*[^*]+\*\*)/).filter(Boolean).map((part) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1];
    if (key) {
      const k = document.createElement('kbd');
      k.textContent = bindings.names(key as Action)[0] ?? '?';
      return k;
    }
    if (part.startsWith('**')) {
      const b = document.createElement('b');
      b.textContent = part.slice(2, -2);
      return b;
    }
    return document.createTextNode(part);
  }));
}

/** The tutorial card at the top of the screen. */
export class Coach {
  private shown = '';
  private readonly lessons: Record<StepId, Lesson>;

  constructor(private readonly bindings: Bindings, config: GameConfig, private readonly touching: () => boolean) {
    this.lessons = lessons(config);
  }

  /** Writes the card again, after a key was changed. */
  refresh(): void {
    this.shown = '';
  }

  update(t: Tutorial | null): void {
    const state = t ? `${t.index} ${t.finished} ${t.resting} ${t.letGo} ${this.touching()}` : '';
    if (t) get('coach-bar').style.transform = `scaleX(${t.progress})`;
    if (state === this.shown) return;
    this.shown = state;
    document.body.classList.toggle('lesson', !!t);
    if (!t) return;
    get('coach').dataset.state = t.finished ? 'end' : t.resting ? 'done' : t.letGo ? 'now' : 'work';
    if (t.finished || !t.step) {
      get('coach-step').textContent = 'Tutorial finished';
      get('coach-title').textContent = 'You are ready';
      writeKeys(get('coach-text'), 'Two things to watch for. A **red arrow** means a torpedo is coming: turn sharply, because diving does not help. **Blinking red lights** are mines: go around them or shoot them.', this.bindings);
      return;
    }
    const lesson = this.lessons[t.step];
    get('coach-step').textContent = `${t.index + 1} of ${TUTORIAL_STEPS.length}`;
    get('coach-title').textContent = t.resting ? 'Done' : t.letGo ? 'Let go now' : lesson.title;
    writeKeys(get('coach-text'), this.touching() ? lesson.touch : lesson.keys, this.bindings);
  }
}
