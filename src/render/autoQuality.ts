/** Seconds of smooth pictures before better graphics get a try. */
const FIRST_WAIT = 20, LONGEST_WAIT = 600;

/** Picks how much detail this device can draw. Level 0 looks best. */
export class AutoQuality {
  level = 0;
  /** How long a picture takes, smoothed. */
  frameMs = 16;
  private slowFor = 0;
  private smoothFor = 0;
  private sinceUp = Infinity;
  private wait = FIRST_WAIT;

  constructor(private readonly lowest: number) {}

  /**
   * Goes down after 2.5 seconds below about 54 pictures a second, and tries going up again
   * after a smooth stretch. When that was too much, it stays down for ten minutes,
   * because a game that keeps trying keeps stuttering.
   * Returns whether the level changed.
   */
  update(dt: number): boolean {
    this.frameMs += (dt * 1000 - this.frameMs) * 0.05;
    this.slowFor = this.frameMs > 18.5 ? this.slowFor + dt : 0;
    // One hiccup should not undo a long smooth stretch.
    this.smoothFor = this.frameMs < 17.8 ? this.smoothFor + dt : Math.max(0, this.smoothFor - dt);
    this.sinceUp += dt;
    if (this.slowFor > 2.5 && this.level < this.lowest) {
      if (this.sinceUp < 15) this.wait = LONGEST_WAIT;
      return this.change(1);
    }
    if (this.smoothFor > this.wait && this.level > 0) {
      this.sinceUp = 0;
      return this.change(-1);
    }
    return false;
  }

  private change(by: number): true {
    this.level += by;
    this.slowFor = this.smoothFor = 0;
    this.frameMs = 16;
    return true;
  }
}
