import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { signal } from '@angular/core';
import type { PostgrestResponse, PostgrestSingleResponse } from '@supabase/supabase-js';
import { App } from './app.component';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { SupabaseService } from './core/data-access/supabase/supabase.service';
import { AssignableTalk, VenueOption } from './core/models/event-management.interface';
import { DashboardEvent, Event } from './core/models/event.interface';
import { OrganizerTalkSubmission } from './core/models/organizer-talk-submission.interface';
import { Person } from './core/models/person.interface';
import { Sponsor } from './core/models/sponsor.interface';

const DEFAULT_EVENT: Event = {
  title: 'Angular Zürich Meetup',
  meetup_url: 'https://www.meetup.com/angularzrh/',
  id: 'event-1',
  slug: 'meetup',
  feature_graphic: null,
  talks: [
    {
      id: 'talk-1',
      title: 'Signals in Practice',
      description: 'How signals make state easier to manage.',
      slides_url: null,
      event_id: 'event-1',
      presentation_time: 30,
      created_by: 'organizer',
      speaker_links: [
        {
          speaker: {
            id: 'speaker-1',
            first_name: 'Ada',
            last_name: 'Lovelace',
            picture_url: null,
            label: 'Engineer',
            company_name: 'Angular Zürich',
          },
        },
      ],
    },
  ],
  venue: {
    title: 'Tech Hub',
    city: 'Zürich',
    zip: '8000',
    street: 'Main Street 1',
    google_maps_url: 'https://maps.example.com',
  },
  starts_at: '2099-04-17T18:30:00.000Z',
  venue_id: 'venue-1',
};

const EMPTY_SPONSORS_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<Sponsor>;

const EMPTY_EVENTS_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<Event>;

const EMPTY_DASHBOARD_EVENTS_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<DashboardEvent>;

const EMPTY_ASSIGNABLE_TALKS_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<AssignableTalk>;

const EMPTY_VENUES_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<VenueOption>;

const EMPTY_PEOPLE_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<Person>;

const EMPTY_TALK_SUBMISSIONS_RESPONSE = {
  data: [],
  error: null,
  count: null,
  status: 200,
  statusText: 'OK',
  success: true,
} satisfies PostgrestResponse<OrganizerTalkSubmission>;

function createEventResponse(event: Event | null): PostgrestSingleResponse<Event | null> {
  return {
    data: event,
    error: null,
    count: null,
    status: 200,
    statusText: 'OK',
    success: true,
  };
}

describe('App', () => {
  let upcomingPublicEventResponse: PostgrestSingleResponse<Event | null> =
    createEventResponse(DEFAULT_EVENT);
  const isAuthenticated = signal(false);
  const userProfile = signal<{ avatarUrl: string | null; displayName: string } | null>(null);

  beforeEach(async () => {
    upcomingPublicEventResponse = createEventResponse(DEFAULT_EVENT);
    isAuthenticated.set(false);
    userProfile.set(null);
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockReturnValue({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: SupabaseService,
          useValue: {
            getUpcomingPublicEvent: vi.fn(async () => upcomingPublicEventResponse),
            getEventBySlug: vi.fn().mockResolvedValue(createEventResponse(DEFAULT_EVENT)),
            getPastEvents: vi.fn().mockResolvedValue(EMPTY_EVENTS_RESPONSE),
            getSponsors: vi.fn().mockResolvedValue(EMPTY_SPONSORS_RESPONSE),
            getOrganizers: vi.fn().mockResolvedValue(EMPTY_PEOPLE_RESPONSE),
            getFormerOrganizers: vi.fn().mockResolvedValue(EMPTY_PEOPLE_RESPONSE),
            getOrganizerTalkSubmissions: vi.fn().mockResolvedValue(EMPTY_TALK_SUBMISSIONS_RESPONSE),
            getDashboardEvents: vi.fn().mockResolvedValue(EMPTY_DASHBOARD_EVENTS_RESPONSE),
            getAssignableTalks: vi.fn().mockResolvedValue(EMPTY_ASSIGNABLE_TALKS_RESPONSE),
            getVenueOptions: vi.fn().mockResolvedValue(EMPTY_VENUES_RESPONSE),
            canCurrentUserManageEvents: vi.fn().mockResolvedValue(true),
            createEvent: vi.fn(),
            getStatsCounts: vi.fn().mockResolvedValue({
              speakers: 0,
              talks: 0,
              events: 0,
            }),
          },
        },
        {
          provide: AuthService,
          useValue: {
            isAuthenticated,
            userProfile,
            waitUntilInitialized: vi.fn().mockResolvedValue(undefined),
            signOut: vi.fn().mockResolvedValue(undefined),
            completeGoogleSignIn: vi.fn().mockResolvedValue('unauthorized'),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });

  it('inherits the event slug through the lazy route entry point', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl(`/events/${DEFAULT_EVENT.slug}`);
    await fixture.whenStable();

    expect(TestBed.inject(SupabaseService).getEventBySlug).toHaveBeenCalledWith(DEFAULT_EVENT.slug);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(DEFAULT_EVENT.title);
    expect(router.url).toBe(`/events/${DEFAULT_EVENT.slug}`);
  });

  it('updates the browser title when navigating from the archive to other pages', async () => {
    const fixture = TestBed.createComponent(App);

    await TestBed.inject(Router).navigateByUrl('/events');
    await fixture.whenStable();

    expect(TestBed.inject(Title).getTitle()).toBe('Past events | Angular Zürich');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain(
      'Past events',
    );

    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();

    expect(TestBed.inject(Title).getTitle()).toBe(
      'Angular Zürich Meetups – Meet. Learn. Ship Angular.',
    );

    await TestBed.inject(Router).navigateByUrl(`/events/${DEFAULT_EVENT.slug}`);
    await fixture.whenStable();

    expect(TestBed.inject(Title).getTitle()).toBe('Event details | Angular Zürich');
  });

  it('completes the lazy auth callback and preserves the login error query parameter', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/auth/callback');
    await fixture.whenStable();

    expect(TestBed.inject(AuthService).completeGoogleSignIn).toHaveBeenCalledOnce();
    expect(router.url).toBe('/login?error=access-denied');
    expect(TestBed.inject(Title).getTitle()).toBe('Organizer sign in | Angular Zürich');
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')?.textContent,
    ).toContain('doesn’t have organizer access');
  });

  it('shows the hero event preview and details link for a future event', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain(DEFAULT_EVENT.title);
    expect(compiled.textContent).toContain('Next on Angular Zürich');
    expect(
      compiled.querySelector<HTMLAnchorElement>(
        `.event-preview__actions a[href="/events/${DEFAULT_EVENT.slug}"]`,
      )?.textContent,
    ).toContain('View details');
  });

  it('hides the hero event preview for a past event', async () => {
    upcomingPublicEventResponse = createEventResponse({
      ...DEFAULT_EVENT,
      starts_at: '2020-04-17T18:30:00.000Z',
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).not.toContain(DEFAULT_EVENT.title);
    expect(compiled.textContent).not.toContain('Next on Angular Zürich');
  });

  it('removes the hero event preview when no future public event is available', async () => {
    upcomingPublicEventResponse = createEventResponse(null);

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.event-preview')).toBeNull();
    expect(compiled.querySelector('.hero-content')?.classList.contains('hero-content--solo')).toBe(
      true,
    );
  });

  it('redirects unauthenticated users away from the dashboard route', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/login');
    expect(compiled.textContent).toContain('Organizer access');
  });

  it('renders the dashboard for authenticated users', async () => {
    isAuthenticated.set(true);
    userProfile.set({
      avatarUrl: null,
      displayName: 'Mateusz Halada',
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/dashboard/talk-submissions');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/dashboard/talk-submissions');
    expect(TestBed.inject(Title).getTitle()).toBe('Talk submissions | Angular Zürich');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(compiled.textContent).toContain('Talk submissions');
      expect(compiled.textContent).toContain('Events');
      expect(compiled.textContent).toContain('No talk submissions yet.');
    });
  });

  it('redirects authenticated dashboard index visits to talk submissions', async () => {
    isAuthenticated.set(true);
    userProfile.set({
      avatarUrl: null,
      displayName: 'Mateusz Halada',
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/dashboard');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/dashboard/talk-submissions');
  });

  it('renders the dashboard events view for authenticated users', async () => {
    isAuthenticated.set(true);
    userProfile.set({
      avatarUrl: null,
      displayName: 'Mateusz Halada',
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/dashboard/events');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/dashboard/events');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(compiled.textContent).toContain('Talk submissions');
      expect(compiled.textContent).toContain('Events');
      expect(compiled.textContent).toContain('Create Event');
      expect(compiled.textContent).toContain('No events yet.');
    });
  });

  it('renders the admin event creation form', async () => {
    isAuthenticated.set(true);
    userProfile.set({
      avatarUrl: null,
      displayName: 'Mateusz Halada',
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/dashboard/events/create');

    const compiled = fixture.nativeElement as HTMLElement;

    expect(router.url).toBe('/dashboard/events/create');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(compiled.querySelector('h1')?.textContent).toContain('Create event');
      expect(compiled.textContent).toContain('Date');
      expect(compiled.textContent).toContain('Time');
      expect(compiled.textContent).toContain('Venue');
      expect(compiled.textContent).toContain('Meetup URL');
      expect(compiled.textContent).toContain('Talk 1');
      expect(compiled.textContent).toContain('Talk 2');
      expect(compiled.textContent).toContain('Add a third talk');
    });
  });
});
