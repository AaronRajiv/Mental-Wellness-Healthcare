import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaArrowRight, FaCalendarCheck, FaCompass, FaHeart, FaLeaf, FaRobot, FaUserMd } from 'react-icons/fa';

const Home = () => {
  const { user } = useAuth();
  const [activeSlide, setActiveSlide] = useState(0);

  const features = [
    {
      icon: <FaUserMd className="text-xl text-teal-700" />,
      title: 'Trusted therapist discovery',
      copy: 'Explore curated therapist profiles with clear specializations, experience, and booking options.'
    },
    {
      icon: <FaRobot className="text-xl text-orange-700" />,
      title: 'Gentle digital support',
      copy: 'Give users an always-available place to reflect, check in, and seek support between sessions.'
    },
    {
      icon: <FaCalendarCheck className="text-xl text-emerald-700" />,
      title: 'Structured care journeys',
      copy: 'Appointments, notes, and follow-up moments are organized into one calm, easy-to-use experience.'
    }
  ];

  const stats = [
    { value: '24/7', label: 'support availability' },
    { value: 'Guided', label: 'intake to follow-up' },
    { value: 'Human + AI', label: 'blended care model' }
  ];

  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?auto=format&fit=crop&w=1400&q=80',
      tag: 'Therapy discovery',
      title: 'Find the right therapist with clarity and care.',
      copy: 'Profiles, experience, and specializations are surfaced in a calmer browsing flow.'
    },
    {
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1400&q=80',
      tag: 'Support moments',
      title: 'Give users a private space to pause and reflect.',
      copy: 'The support area is designed for emotional check-ins between therapy sessions.'
    },
    {
      image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1400&q=80',
      tag: 'Care coordination',
      title: 'Appointments, follow-ups, and support in one place.',
      copy: 'A single wellness platform for structured care journeys and softer day-to-day guidance.'
    }
  ];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [slides.length]);

  return (
    <div className="page-shell">
      <div className="page-container space-y-12 pb-10">
        <section className="fade-in">
          <div className="overflow-hidden rounded-[34px] border border-[color:var(--line-strong)] bg-[#1c1814] shadow-[0_28px_60px_rgba(44,31,17,0.18)]">
            <div className="relative min-h-[650px] sm:min-h-[740px]">
              {slides.map((slide, index) => (
                <div
                  key={slide.title}
                  className={`absolute inset-0 transition-all duration-700 ${index === activeSlide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#1c1814]/86 via-[#1c1814]/56 to-[#1c1814]/14" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c1814]/72 via-transparent to-transparent" />
                </div>
              ))}
              <div className="absolute inset-0 flex items-end px-6 py-8 sm:px-10 sm:py-10 lg:px-14">
                <div className="grid w-full gap-8 lg:grid-cols-1 lg:items-end">
                  <div className="max-w-3xl text-white">
                    <span className="eyebrow text-white before:bg-white">Digital wellness care</span>
                    <h1 className="mt-5 max-w-3xl font-['Instrument_Serif'] text-[3.25rem] leading-[0.9] sm:text-[4.9rem] lg:text-[5.5rem]">
                      Therapy and support in one calmer space.
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
                      Find trusted therapists, access 24/7 support, and manage your wellness journey all in one warm, intuitive platform.
                    </p>

                    {!user ? (
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Link to="/register" className="btn-primary">
                          Create an account <FaArrowRight className="ml-2" />
                        </Link>
                        <Link to="/login" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/16">
                          Sign in
                        </Link>
                        <Link to="/therapist" className="btn-accent">
                          Therapist portal
                        </Link>
                      </div>
                    ) : (
                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Link to="/dashboard" className="btn-primary">
                          Open dashboard <FaArrowRight className="ml-2" />
                        </Link>
                        <Link to="/therapists" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/16">
                          Browse therapists
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid gap-4 border-t border-white/10 bg-[#201b17] px-6 py-5 sm:grid-cols-3 sm:px-10 lg:px-14">
              {stats.map((item) => (
                <div key={item.label} className="rounded-[22px] border border-white/15 bg-gradient-to-br from-white/8 to-white/4 px-4 py-4 hover:bg-white/12 transition-all">
                  <div className="text-[1.55rem] font-extrabold text-white">{item.value}</div>
                  <div className="mt-1 text-sm text-white/75 font-medium">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials & Ratings Section */}
        <section className="fade-in fade-in-delay-1">
          <div className="mb-8">
            <span className="eyebrow">Success stories</span>
            <h2 className="section-title mt-4">Loved by our community</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Sarah M.',
                role: 'User',
                rating: 5,
                text: 'Finding the right therapist was so easy. The platform made me feel heard from day one.',
                avatar: '👩‍⚕️'
              },
              {
                name: 'James T.',
                role: 'Patient',
                rating: 5,
                text: 'The 24/7 support chatbot has been a lifesaver between my therapy sessions. Truly transformative.',
                avatar: '👨‍💼'
              },
              {
                name: 'Elena R.',
                role: 'User',
                rating: 5,
                text: 'The warm, calming design makes mental wellness feel accessible instead of intimidating.',
                avatar: '👩‍🦰'
              }
            ].map((testimonial, index) => (
              <div key={index} className="card-panel border-l-4 border-l-teal-600">
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-4xl">{testimonial.avatar}</div>
                  <div>
                    <div className="font-semibold text-slate-900">{testimonial.name}</div>
                    <div className="text-xs text-slate-600">{testimonial.role}</div>
                  </div>
                </div>
                <div className="flex gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-lg">⭐</span>
                  ))}
                </div>
                <p className="text-sm leading-6 muted-copy italic">{testimonial.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Impact Statistics Section */}
        <section className="fade-in fade-in-delay-2">
          <div className="mb-8">
            <span className="eyebrow">Our impact</span>
            <h2 className="section-title mt-4">Growing community wellness</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { number: '2,500+', label: 'Happy users', color: 'from-teal-50 to-teal-100' },
              { number: '450+', label: 'Licensed therapists', color: 'from-emerald-50 to-emerald-100' },
              { number: '98%', label: 'Satisfaction rate', color: 'from-orange-50 to-orange-100' },
              { number: '24/7', label: 'Available support', color: 'from-blue-50 to-blue-100' }
            ].map((stat, index) => (
              <div
                key={index}
                className={`bg-gradient-to-br ${stat.color} rounded-[24px] border border-white/40 p-6 text-center transition hover:shadow-lg`}
              >
                <div className="font-['Instrument_Serif'] text-4xl font-bold text-slate-900 mb-2">{stat.number}</div>
                <div className="text-sm font-medium text-slate-700">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="fade-in fade-in-delay-1 space-y-4">
            <span className="eyebrow">Care architecture</span>
            <h2 className="section-title">A more human flow from browsing to support</h2>
            <p className="text-base leading-7 muted-copy">
              Instead of equally weighted tiles and generic feature cards, the experience now emphasizes guidance,
              rhythm, and emotional legibility.
            </p>
            <div className="soft-panel bg-[#ede2d4]">
              <div className="label-chip">Design direction</div>
              <p className="mt-3 text-sm leading-7 text-[#5c4e41]">
                Warm paper textures, serif-led hierarchy, and asymmetrical sections inspired by editorial wellness brands.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => (
              <article key={feature.title} className={`card-panel fade-in fade-in-delay-${Math.min(index + 2, 4)} ${index === 1 ? 'md:-translate-y-5' : ''}`}>
                <div className="mb-4 inline-flex rounded-[18px] bg-[#f2ecdf] p-3">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 muted-copy">{feature.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="editorial-panel fade-in fade-in-delay-2">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <span className="eyebrow">Journey</span>
              <h2 className="section-title mt-4">A clearer path from first visit to active care</h2>
              <p className="mt-4 max-w-xl text-base leading-7 muted-copy">
                Each step is presented more like guidance than software instruction, helping the product feel reassuring instead of mechanical.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['Create your account', 'Register and keep your personal wellness space in one place.'],
                ['Find the right therapist', 'Search profiles by specialization and experience.'],
                ['Book your session', 'Choose a date, time, and format that fits your needs.'],
                ['Stay supported', 'Use the chatbot and dashboard between scheduled sessions.']
              ].map(([title, copy], index) => (
                <div key={title} className={`soft-panel ${index % 2 === 0 ? 'bg-white/72' : 'bg-[#faf3ea]'}`}>
                  <div className="text-sm font-bold uppercase tracking-[0.18em] text-[#7a6f66]">Step {index + 1}</div>
                  <div className="mt-2 text-lg font-semibold text-slate-900">{title}</div>
                  <p className="mt-2 text-sm leading-6 muted-copy">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="card-panel">
            <FaCompass className="text-lg text-[#23443b]" />
            <div className="mt-4 text-lg font-semibold">Find orientation quickly</div>
            <p className="mt-2 text-sm leading-6 muted-copy">Clear landmarks and page rhythm make the product easier to read at a glance.</p>
          </div>
          <div className="card-panel bg-[#f2e6d8]">
            <FaLeaf className="text-lg text-[#c86f4a]" />
            <div className="mt-4 text-lg font-semibold">Reduce visual stress</div>
            <p className="mt-2 text-sm leading-6 muted-copy">Fewer floating shapes, calmer contrast, and warmer surfaces reduce “template” fatigue.</p>
          </div>
          <div className="card-panel">
            <FaHeart className="text-lg text-[#23443b]" />
            <div className="mt-4 text-lg font-semibold">Feel more cared for</div>
            <p className="mt-2 text-sm leading-6 muted-copy">The experience now reads more like a wellness brand than a standard admin-heavy web app.</p>
          </div>
        </section>

        <footer className="fade-in fade-in-delay-3 flex flex-col gap-3 border-t border-[color:var(--line)] px-1 pt-2 text-sm muted-copy sm:flex-row sm:items-center sm:justify-between">
          <div>Mental Wellness platform for therapy discovery, appointments, and support.</div>
          <div className="flex gap-4 subtle-copy">
            <span>Warm</span>
            <span>Grounded</span>
            <span>Editorial</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Home;
