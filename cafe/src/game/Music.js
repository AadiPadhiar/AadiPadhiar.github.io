export default class Music {
  play = () => {
    if (this.track?.paused) this.track.play().catch(() => {});
  };

  constructor() {
    window.addEventListener('pagehide', () => this.track?.pause());
    window.addEventListener('pageshow', (event) => {
      if (event.persisted && this.track) this.start();
    });
  }

  select(track) {
    if (this.track !== track) this.track?.pause();
    this.track = track;
    this.track.volume = .3;
    this.track.onplaying = () => {
      if (this.track !== track) return;
      window.removeEventListener('keydown', this.play);
      window.removeEventListener('click', this.play);
    };
    this.start();
  }

  start() {
    window.addEventListener('keydown', this.play);
    window.addEventListener('click', this.play);
    this.play();
  }
}
