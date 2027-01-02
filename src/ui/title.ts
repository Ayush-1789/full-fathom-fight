import type { Career } from '../session/career';

const get = (id: string) => document.getElementById(id)!;
/** Seconds that each goal of the day stays. The style sheet fades them at the same pace. */
const TURN = 4.5;

/** The first page: rank, the goals of the day in turn, and the boat, which a finger or the mouse turns around. */
export class TitleScreen {
  private now = 0;
  private stats = 0;

  constructor(private readonly career: Career, onTurn: (share: number) => void) {
    const page = get('title'), card = get('boat-card');
    let from: number | null = null;
    page.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('button')) return;
      from = e.clientX;
      page.setPointerCapture(e.pointerId);
    });
    page.addEventListener('pointermove', (e) => {
      if (from === null) return;
      onTurn((e.clientX - from) / innerWidth);
      from = e.clientX;
    });
    for (const end of ['pointerup', 'pointercancel'] as const) page.addEventListener(end, () => { from = null; });
    card.addEventListener('click', () => this.showStats(get('boat-stats').classList.contains('on') ? 0 : 7));
    get('goal-turn').addEventListener('animationiteration', () => { this.now = (this.now + 1) % 3; this.showGoal(); });
  }

  show(): void {
    const { rankName, next } = this.career;
    get('rank-name').textContent = rankName;
    get('rank-more').textContent = next ? `${next.missing} ${next.missing === 1 ? 'point' : 'points'} to ${next.name}` : 'Highest rank';
    get('rank-bar').style.transform = `scaleX(${next?.share ?? 1})`;
    this.now = 0;
    this.showGoal();
    this.showStats(0);
  }

  /** What the boat is good at, for some seconds. */
  showStats(seconds: number): void {
    clearTimeout(this.stats);
    get('boat-stats').classList.toggle('on', seconds > 0);
    if (seconds > 0) this.stats = window.setTimeout(() => this.showStats(0), seconds * 1000);
  }

  private showGoal(): void {
    const { goals } = this.career, { goal, done } = goals[this.now]!, all = done >= goal.need;
    get('goal-head').textContent = `TODAY ${goals.filter((g) => g.done >= g.goal.need).length}/${goals.length}`;
    get('goal-line').textContent = goal.text;
    get('goal-count').textContent = all ? 'Done' : `${Math.floor(done)} of ${goal.need}`;
    get('goal-count').classList.toggle('done', all);
    get('goal-bar').style.transform = `scaleX(${done / goal.need})`;
    get('goal-turn').style.animationDuration = `${TURN}s`;
  }
}
