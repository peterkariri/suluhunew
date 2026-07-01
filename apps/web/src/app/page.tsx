import Image from 'next/image';
import Link from 'next/link';
import {
  Phone,
  ShieldCheck,
  BadgeCheck,
  HeartHandshake,
  Video,
  Smartphone,
  Brain,
  Calendar,
  Globe,
  ArrowRight,
  Leaf,
  Lock,
  Award,
  Heart,
  MapPin,
  Star,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getDictionary } from '@/i18n/dictionaries';

const stats = [
  { value: '2,000+', label: 'Sessions delivered' },
  { value: '45+', label: 'Licensed therapists' },
  { value: '5', label: 'Counties served' },
  { value: 'M-Pesa', label: 'Payments accepted' },
];

const steps = [
  {
    num: '01',
    Icon: Brain,
    title: 'Find your therapist',
    body: 'Browse CPB-licensed professionals by specialty, language, and availability. Every profile is board-verified.',
  },
  {
    num: '02',
    Icon: Calendar,
    title: 'Book a session',
    body: 'Pick a time that suits you — mornings, evenings, or weekends. Pay instantly with M-Pesa Lipa Na M-Pesa.',
  },
  {
    num: '03',
    Icon: Heart,
    title: 'Begin healing',
    body: 'Join your encrypted video session from anywhere. Your therapist is ready and your privacy is guaranteed.',
  },
];

const trustBadges = [
  { Icon: Award, label: 'CPB Registered', sub: 'Counsellors & Psychologists Board of Kenya' },
  { Icon: Lock, label: 'KDPA Compliant', sub: 'Kenya Data Protection Act 2019' },
  { Icon: Phone, label: 'Crisis Line 24/7', sub: 'Befrienders Kenya: 0800 723 253' },
  { Icon: ShieldCheck, label: 'End-to-end Encrypted', sub: 'Your records and sessions are private' },
];

export default function HomePage() {
  const t = getDictionary('en');

  const features = [
    {
      Icon: ShieldCheck,
      title: t['landing.feature.secure.title'],
      body: t['landing.feature.secure.body'],
      bg: 'bg-tertiary',
    },
    {
      Icon: BadgeCheck,
      title: t['landing.feature.licensed.title'],
      body: t['landing.feature.licensed.body'],
      bg: 'bg-secondary',
    },
    {
      Icon: HeartHandshake,
      title: t['landing.feature.access.title'],
      body: t['landing.feature.access.body'],
      bg: 'bg-primary',
    },
    {
      Icon: Video,
      title: 'Secure video sessions',
      body: 'Meet face-to-face from home, office, or anywhere. Optimised for Safaricom data bundles and 2G connections.',
      bg: 'bg-tertiary',
    },
    {
      Icon: Smartphone,
      title: 'Pay with M-Pesa',
      body: 'No bank account needed. Book and pay in seconds via Lipa Na M-Pesa. Transparent pricing, no hidden fees.',
      bg: 'bg-secondary',
    },
    {
      Icon: Globe,
      title: 'Kiswahili & English',
      body: 'Every therapist offers sessions in both languages. Speak in whichever feels most natural to you.',
      bg: 'bg-primary',
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-surface">

      {/* ── Top bar — crisis line + contact ── */}
      <div className="bg-primary text-on-primary">
        <div className="container flex flex-col items-center justify-between gap-1 py-2 text-xs sm:flex-row">
          <div className="flex items-center gap-2">
            <Phone className="h-3 w-3 shrink-0" aria-hidden />
            <span>{t['landing.crisis']}</span>
          </div>
          <div className="flex items-center gap-1 text-on-primary-container">
            <MapPin className="h-3 w-3" aria-hidden />
            <span>Eldoret, Uasin Gishu County · Kenya</span>
          </div>
        </div>
      </div>

      {/* ── Header — white, professional ── */}
      <header className="sticky top-0 z-50 border-b border-outline-variant bg-surface-container-lowest shadow-ambient">
        <div className="container flex items-center justify-between py-4">
          <div className="flex flex-col leading-tight">
            <span className="font-display text-2xl font-bold text-primary">Suluhu</span>
            <span className="text-xs font-medium text-secondary">Therapy Center</span>
          </div>
          <nav className="hidden items-center gap-8 text-sm font-medium text-on-surface-variant md:flex">
            <Link href="#how-it-works" className="hover:text-primary transition-colors">How it works</Link>
            <Link href="#features" className="hover:text-primary transition-colors">Services</Link>
            <Link href="/register?role=therapist" className="hover:text-primary transition-colors">For Therapists</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Book a session</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* ── Hero — split layout (Healing template style) ── */}
      <section className="relative overflow-hidden bg-surface-container-lowest">
        {/* Subtle left-side accent */}
        <div className="pointer-events-none absolute left-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-outline-variant to-transparent" aria-hidden />

        <div className="container relative z-10 grid min-h-[88vh] items-center gap-12 py-16 lg:grid-cols-2 lg:py-0">

          {/* ── Left: Content ── */}
          <div className="flex flex-col gap-6 lg:pr-8">
            {/* Badge */}
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-accent-teal-light px-4 py-2">
              <Leaf className="h-4 w-4 text-secondary" aria-hidden />
              <span className="text-sm font-semibold text-secondary">
                CPB-licensed therapists · Rift Valley
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-display text-5xl font-bold leading-tight text-on-surface lg:text-6xl">
              {t['landing.heading']}
            </h1>

            <p className="max-w-lg text-lg leading-relaxed text-on-surface-variant">
              {t['landing.subheading']}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/register">
                  {t['landing.cta.start']}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/register?role=therapist">{t['landing.cta.therapist']}</Link>
              </Button>
            </div>

            {/* Inline stats */}
            <div className="flex flex-wrap gap-8 border-t border-outline-variant pt-6">
              {stats.map(({ value, label }) => (
                <div key={label}>
                  <div className="font-display text-2xl font-bold text-primary">{value}</div>
                  <div className="text-sm text-on-surface-variant">{label}</div>
                </div>
              ))}
            </div>

            {/* Review stars */}
            <div className="flex items-center gap-2 text-sm text-on-surface-variant">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" aria-hidden />
                ))}
              </div>
              <span>Trusted by patients across the Rift Valley</span>
            </div>
          </div>

          {/* ── Right: Therapist photo + floating cards ── */}
          <div className="relative h-[560px] lg:h-[700px]">

            {/* Main photo */}
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              <Image
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&h=900&q=85&fit=crop&crop=faces"
                alt="Licensed therapist ready for a session"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-top"
                priority
              />
              {/* Bottom gradient so booking card text pops */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/75 via-primary/10 to-transparent" />
            </div>

            {/* Top-left CPB badge */}
            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 shadow-ambient-lg backdrop-blur-sm">
              <BadgeCheck className="h-5 w-5 text-secondary" aria-hidden />
              <span className="text-xs font-bold text-on-surface">CPB Board Verified</span>
            </div>

            {/* Top-right experience badge */}
            <div className="absolute right-5 top-5 flex flex-col items-center rounded-2xl bg-primary/90 px-4 py-3 shadow-ambient-lg backdrop-blur-sm">
              <span className="font-display text-2xl font-bold text-on-primary">45+</span>
              <span className="text-xs text-on-primary-container">Therapists</span>
            </div>

            {/* Bottom booking card */}
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-4 shadow-ambient-lg backdrop-blur-sm">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-secondary" aria-hidden />
                  <span className="text-sm font-bold text-on-surface">Book a Session</span>
                </div>
                <span className="rounded-full bg-accent-teal-light px-2 py-0.5 text-xs font-semibold text-secondary">
                  Slots open today
                </span>
              </div>
              <div className="mb-3 grid grid-cols-4 gap-1.5">
                {[
                  { day: 'Mon', date: '14' },
                  { day: 'Wed', date: '16' },
                  { day: 'Thu', date: '17' },
                  { day: 'Fri', date: '18' },
                ].map(({ day, date }, i) => (
                  <div
                    key={day}
                    className={`rounded-lg py-1.5 text-center ${
                      i === 1
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    <div className="text-xs">{day}</div>
                    <div className="text-sm font-bold">{date}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <Button asChild size="sm" className="flex-1">
                  <Link href="/register">Confirm &amp; Book</Link>
                </Button>
                <div className="flex items-center gap-1 text-xs text-on-surface-variant">
                  <Smartphone className="h-3 w-3" aria-hidden />
                  <span>M-Pesa</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <section className="bg-primary py-10 text-on-primary">
        <div className="container grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="font-display text-3xl font-bold lg:text-4xl">{value}</div>
              <div className="mt-1 text-sm text-on-primary-container">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-surface py-24">
        <div className="container">
          <div className="mb-16 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
              How it works
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-on-surface lg:text-4xl">
              Three steps to feeling better
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-on-surface-variant">
              No referrals needed. No long waits. Just support, when you need it.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {steps.map(({ num, Icon, title, body }) => (
              <div key={num} className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary shadow-ambient-lg">
                    <Icon className="h-9 w-9 text-on-primary" aria-hidden />
                  </div>
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-xs font-bold text-on-secondary">
                    {num}
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-on-surface">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section className="bg-surface-container-low py-24">
        <div className="container">
          <div className="mb-16 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
              Why Suluhu
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-on-surface lg:text-4xl">
              Everything you need to feel supported
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ Icon, title, body, bg }) => (
              <article
                key={title}
                className="group rounded-xl border border-outline-variant bg-surface-container-lowest p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-ambient-lg"
              >
                <span
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg ${bg} text-on-primary`}
                >
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mb-2 font-display text-lg font-semibold text-on-surface">{title}</h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Kenya Landscape / Healing Section ── */}
      <section className="relative overflow-hidden py-28">
        {/* Real Kenyan landscape — Rift Valley green hills */}
        <Image
          src="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1600&h=800&q=85&fit=crop"
          alt="Serene green hills of the Rift Valley, Kenya"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Deep green overlay for readability */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(135deg, rgba(6,78,59,0.88) 0%, rgba(22,106,89,0.82) 50%, rgba(6,78,59,0.88) 100%)' }}
          aria-hidden
        />

        <div className="container relative z-10 text-center">
          <Leaf className="mx-auto mb-6 h-12 w-12 text-green-300" aria-hidden />
          <blockquote className="mx-auto max-w-3xl font-display text-3xl font-bold leading-snug text-white lg:text-4xl">
            &ldquo;The Rift Valley has always been a place of healing. Suluhu brings that spirit
            into the digital age — compassionate care, rooted in Kenya.&rdquo;
          </blockquote>
          <p className="mt-6 text-lg text-white/70">
            Professional mental health support, wherever you are in Kenya.
          </p>
          <div className="mt-10">
            <Button
              asChild
              size="lg"
              className="bg-white text-secondary shadow-lg hover:bg-white/90"
            >
              <Link href="/register">
                Start your journey
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Therapist Showcase ── */}
      <section className="bg-surface py-24">
        <div className="container">
          <div className="mb-14 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
              Our therapists
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-on-surface lg:text-4xl">
              Meet the people behind your healing
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-on-surface-variant">
              Every therapist on Suluhu is board-verified, compassionate, and fluent in the Kenyan experience.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&h=480&q=85&fit=crop&crop=faces',
                name: 'Dr. Amina Wanjiru',
                title: 'Clinical Psychologist',
                tags: ['Trauma', 'Anxiety', 'CBT'],
                lang: 'EN · SW',
              },
              {
                photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=480&q=85&fit=crop&crop=faces',
                name: 'Mr. Joseph Kiprotich',
                title: 'Counselling Psychologist',
                tags: ['Grief', 'Depression', 'Family'],
                lang: 'EN · KL',
              },
              {
                photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=480&q=85&fit=crop&crop=faces',
                name: 'Ms. Grace Adhiambo',
                title: 'Licensed Therapist',
                tags: ['Relationships', 'Stress', 'Youth'],
                lang: 'EN · SW',
              },
            ].map(({ photo, name, title, tags, lang }) => (
              <div
                key={name}
                className="group overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-ambient transition-all duration-200 hover:-translate-y-1 hover:shadow-ambient-lg"
              >
                {/* Photo */}
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={photo}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-secondary backdrop-blur-sm">
                    {lang}
                  </span>
                </div>
                {/* Info */}
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-display font-bold text-on-surface">{name}</div>
                      <div className="text-sm text-secondary">{title}</div>
                    </div>
                    <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" aria-label="CPB verified" />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-accent-teal-light px-2.5 py-0.5 text-xs font-medium text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Button asChild variant="secondary" size="sm" className="mt-4 w-full">
                    <Link href="/register">Book a session</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button asChild variant="ghost" size="md">
              <Link href="/register">
                Browse all therapists
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Trust & Compliance ── */}
      <section className="bg-surface-container-lowest py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">
              Built on trust
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-on-surface lg:text-3xl">
              Your safety is our foundation
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trustBadges.map(({ Icon, label, sub }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded-xl border border-outline-variant bg-surface p-6 text-center shadow-ambient"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-teal-light">
                  <Icon className="h-7 w-7 text-secondary" aria-hidden />
                </div>
                <div className="font-display font-semibold text-on-surface">{label}</div>
                <div className="mt-1 text-xs leading-snug text-on-surface-variant">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section
        className="py-24"
        style={{
          background: 'linear-gradient(135deg, #00386d 0%, #003d52 45%, #166a59 100%)',
        }}
      >
        <div className="container text-center">
          <h2 className="font-display text-4xl font-bold text-white lg:text-5xl">
            Your first step takes courage.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">
            We&apos;re here when you&apos;re ready. Browse therapists for free — no commitment, no
            pressure.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="bg-white text-primary shadow-lg hover:bg-white/90"
            >
              <Link href="/register">
                Find a therapist
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/30 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/login">I already have an account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-outline-variant bg-surface-container-lowest">
        <div className="container py-10">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-display text-lg font-bold text-primary">
                {t['brand.name']}
              </div>
              <div className="mt-1 flex items-center gap-1 text-sm text-on-surface-variant">
                <MapPin className="h-3 w-3" aria-hidden />
                <span>Eldoret, Uasin Gishu County, Kenya</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Get started</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-outline-variant pt-6 text-xs text-on-surface-variant sm:flex-row">
            <span>
              © {new Date().getFullYear()} {t['brand.name']} · Eldoret, Kenya
            </span>
            <div className="flex gap-6">
              <span>Kenya Data Protection Act 2019 compliant</span>
              <span>CPB Registered Therapists</span>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
