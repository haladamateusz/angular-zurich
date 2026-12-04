import { ErrorNoticeComponent } from '../../../../ui/error-notice/error-notice.component';
import { DOCUMENT } from '@angular/common';
import {
  Component,
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Event } from '../../../../core/models/event.interface';
import { Sponsor } from '../../../../core/models/sponsor.interface';
import { EventDateFormatPipe } from '../../../../ui/date-format/event-date-format.pipe';

const SPONSORS_REVEAL_ANIMATION = 'hero-intro-reveal';
const SPONSORS_REVEAL_FALLBACK_MS = 800;

@Component({
  selector: 'app-hero',
  imports: [ErrorNoticeComponent, EventDateFormatPipe, RouterLink],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  readonly sponsors = input.required<Sponsor[]>();
  readonly sponsorsLoading = input(false);
  readonly sponsorsLoadFailed = input(false);
  readonly eventLoading = input(false);
  readonly event = input<Event | null>(null);
  readonly retrySponsors = output<void>();
  readonly sponsorsRevealStarted = output<void>();

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly view = this.document.defaultView;
  private readonly hasRendered = signal(false);
  private hasStartedSponsorsReveal = false;
  private sponsorsRevealFallback: number | null = null;
  protected readonly animateHeroIntro = computed(() => this.hasRendered() && !this.eventLoading());
  protected readonly animateEventContent = computed(
    () => this.animateHeroIntro() && !!this.event(),
  );
  protected readonly usesSoloLayout = computed(() => !this.event());

  protected readonly previewTalks = computed(() =>
    (this.event()?.talks ?? []).slice(0, 3).map((talk) => {
      const speaker = talk.speaker_links.find((link) => link.speaker)?.speaker ?? null;
      const firstName = speaker?.first_name?.trim() ?? '';
      const lastName = speaker?.last_name?.trim() ?? '';
      const speakerName = `${firstName} ${lastName}`.trim() || 'Angular Zürich speaker';
      const initials =
        `${firstName.charAt(0)}${lastName.charAt(0)}`.trim() || speakerName.charAt(0).toUpperCase();

      return {
        id: talk.id,
        title: talk.title,
        speakerName,
        speakerImage: speaker?.picture_url ?? null,
        initials,
      };
    }),
  );

  constructor() {
    afterNextRender({
      write: () => {
        this.hasRendered.set(true);
      },
    });

    effect(() => {
      if (!this.animateHeroIntro()) {
        this.cancelSponsorsRevealFallback();
        return;
      }

      if (this.prefersReducedMotion()) {
        this.startSponsorsReveal();
        return;
      }

      this.scheduleSponsorsRevealFallback();
    });
    this.destroyRef.onDestroy(() => this.cancelSponsorsRevealFallback());
  }

  protected onSponsorsAnimationStart(event: AnimationEvent): void {
    // Angular prefixes component-scoped keyframe names.
    if (
      event.target !== event.currentTarget ||
      !event.animationName.endsWith(SPONSORS_REVEAL_ANIMATION)
    ) {
      return;
    }

    this.startSponsorsReveal();
  }

  private prefersReducedMotion(): boolean {
    return (
      this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    );
  }

  private startSponsorsReveal(): void {
    if (!this.animateHeroIntro() || this.hasStartedSponsorsReveal) {
      return;
    }

    this.hasStartedSponsorsReveal = true;
    this.cancelSponsorsRevealFallback();
    this.sponsorsRevealStarted.emit();
  }

  private scheduleSponsorsRevealFallback(): void {
    if (!this.view || this.hasStartedSponsorsReveal || this.sponsorsRevealFallback !== null) {
      return;
    }

    this.sponsorsRevealFallback = this.view.setTimeout(() => {
      this.sponsorsRevealFallback = null;
      this.startSponsorsReveal();
    }, SPONSORS_REVEAL_FALLBACK_MS);
  }

  private cancelSponsorsRevealFallback(): void {
    if (this.sponsorsRevealFallback === null || !this.view) {
      return;
    }

    this.view.clearTimeout(this.sponsorsRevealFallback);
    this.sponsorsRevealFallback = null;
  }
}
