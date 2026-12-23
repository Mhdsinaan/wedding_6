import { useState, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroPortrait from './assets/couple-2.jpg';
import { ScratchDate, Countdown, saveCalendar, Gallery, ShareButton, MusicButton } from './WeddingFeatures';

gsap.registerPlugin(ScrollTrigger);

function Opening({opened, openInvitation, coupleImage}) {
  return (
<div className={'opening'+(opened?' open':'')} id="opening" role="dialog" aria-label="Open wedding invitation" aria-modal={!opened} aria-hidden={opened}>
<div className="parchment"><div className="opening-name">D <i>&</i> A</div></div>
<div className="gate left"><div className="gate-outline"></div></div><div className="gate right"><div className="gate-outline"></div></div>
<div className="gate-top"><div className="crest">❦</div><div className="small-title">THE WEDDING OF</div><figure className="opening-couple"><img src={coupleImage} alt="Daniel and Anna" /></figure><div className="couple">Daniel & Anna</div><div className="small-title">YOU ARE CORDIALLY INVITED</div></div>
<div className="ribbon" aria-hidden="true"><svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="gold" x1="0" x2="1"><stop stopColor="#785224" /><stop offset=".23" stopColor="#ead49a" /><stop offset=".6" stopColor="#b18b4f" /><stop offset="1" stopColor="#f9e2ae" /></linearGradient></defs><g fill="none" stroke="url(#gold)" strokeWidth="5" strokeLinecap="round"><path d="M0 64Q91 73 180 85T360 64" /><path d="M0 73Q88 82 180 92T360 73" /><path d="M180 86C126 19 74 42 97 65Q119 94 180 86C236 16 283 42 260 65Q241 94 180 86Z" /><path d="M180 88Q151 133 126 166M181 90Q216 127 242 170" /></g><circle cx="181" cy="87" r="8" fill="#b58d52" stroke="#f6dea2" strokeWidth="2" /></svg></div>
<button id="openInvitation" onClick={openInvitation} disabled={opened} className="wax" type="button"><span>Tap to</span><strong>Open</strong><span className="wax-flourish">❦</span></button>
<div className="opening-foot">A ROYAL WEDDING INVITATION</div></div>
  );
}

function ProgramsPage({onBack}) {
  return (
    <main className="programs-page" id="programs">
      <header className="programs-hero">
        <p className="kicker">SATURDAY · 20 FEBRUARY 2027</p>
        <h1>Wedding Programs</h1>
        <p>Daniel &amp; Anna</p>
      </header>
      <section className="programs-list" aria-label="Wedding program schedule">
        {[
          ['10:00 AM', 'Guest Arrival', 'Welcome & blessings'],
          ['10:30 AM', 'Wedding Ceremony', 'Exchange of vows'],
          ['12:30 PM', 'Wedding Lunch', 'With love and fellowship'],
          ['7:00 PM', 'Reception', 'An evening to remember']
        ].map(([time,title,description],index) => (
          <article className="program-card" key={title}>
            <span className="program-number">{String(index+1).padStart(2,'0')}</span>
            <time>{time}</time>
            <div><h2>{title}</h2><p>{description}</p></div>
          </article>
        ))}
      </section>
      <button className="pill programs-back" type="button" onClick={onBack}>Back to Invitation</button>
    </main>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [page, setPage] = useState(() => location.hash === '#programs' ? 'programs' : 'invitation');
  useEffect(() => {
    const syncPage = () => setPage(location.hash === '#programs' ? 'programs' : 'invitation');
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);
  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [opened]);
  useEffect(() => {
    if (!opened) {
      const ctx = gsap.context(() => {
        gsap.to('.wax', { scale: 1.06, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
        gsap.to('.gate-top', { y: -8, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      });
      return () => ctx.revert();
    }

    const removeTiltListeners = [];
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-copy > *', { y: 34, opacity: 0, duration: 0.9, stagger: 0.075 })
        .from('.hero-portrait', { rotationY: -24, scale: 0.82, duration: 1.1, ease: 'back.out(1.25)' }, '-=0.55');

      gsap.utils.toArray('.section').forEach((section) => {
        gsap.from(section, {
          scrollTrigger: { trigger: section, start: 'top 82%', once: true },
          y: 72,
          opacity: 0,
          rotateX: 5,
          transformOrigin: '50% 100%',
          duration: 1,
          ease: 'power3.out'
        });
      });

      gsap.from('.farewell > div', {
        scrollTrigger: { trigger: '.farewell', start: 'top 78%', once: true },
        y: 55,
        opacity: 0,
        scale: 0.96,
        duration: 1.1,
        ease: 'power3.out'
      });

      const tiltTargets = gsap.utils.toArray('[data-tilt]');
      const onMove = (event) => {
        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        gsap.to(target, {
          rotateY: px * 9,
          rotateX: py * -9,
          y: -5,
          duration: 0.35,
          overwrite: true,
          ease: 'power2.out'
        });
      };
      const onLeave = (event) => gsap.to(event.currentTarget, { rotateX: 0, rotateY: 0, y: 0, duration: 0.65, ease: 'elastic.out(1,0.55)' });
      tiltTargets.forEach((target) => {
        target.addEventListener('pointermove', onMove);
        target.addEventListener('pointerleave', onLeave);
      });
      removeTiltListeners.push(() => {
        tiltTargets.forEach((target) => {
          target.removeEventListener('pointermove', onMove);
          target.removeEventListener('pointerleave', onLeave);
        });
      });
    });

    ScrollTrigger.refresh();
    return () => {
      removeTiltListeners.forEach((remove) => remove());
      ctx.revert();
    };
  }, [opened]);
  function openInvitation() {
    setOpened(true);
    window.scrollTo(0,0);
  }
  function showPrograms() {
    location.hash = 'programs';
  }
  function showInvitation() {
    location.hash = 'invitation';
  }
  if (page === 'programs') {
    return (
      <div className="frame">
        <ProgramsPage onBack={showInvitation}/>
        <MusicButton/>
      </div>
    );
  }
  return (

<div className="frame">
<main id="invitation" inert={!opened}>
<section className="hero ornamented" id="top"><div className="hero-copy"><div className="tiny">BY THE GRACE OF GOD</div><div className="cross" aria-hidden="true">✝</div><p className="intro">Together with our families<br />we joyfully invite you to celebrate</p><figure className="hero-portrait"><img src={heroPortrait} alt="Daniel and Anna, the fictional Kerala wedding couple" width={512} height={512}/></figure><h1>Daniel<span>&</span>Anna</h1><p className="hero-date">A BEAUTIFUL BEGINNING</p><div className="divider"><span>❦</span></div><p className="hero-message">Two hearts. One promise.<br />A lifetime of love.</p><button className="pill programs-link" type="button" onClick={showPrograms}>View Wedding Programs</button><a href="#date" className="scroll-link">SCROLL TO EXPLORE<span>⌄</span></a></div></section>
<section className="section" id="date"><div className="orn"><span>❦</span></div><p className="kicker">A LITTLE SURPRISE</p><h2>Scratch to Reveal</h2><p className="body-copy">A special date, a beautiful beginning.<br />Rub the golden heart to uncover it.</p>
<ScratchDate/><button className="pill" onClick={saveCalendar} type="button">Save the Date</button><Countdown/></section>
<Gallery/>
<section className="section" id="timeline"><div className="orn"><span>✧</span></div><p className="kicker">CELEBRATE WITH US</p><h2>Program Timeline</h2><p className="body-copy">Saturday, 20 February 2027</p><div className="timeline"><article><time>10:00 AM</time><i></i><div><h3>Guest arrival</h3><p>Welcome & blessings</p></div></article><article><time>10:30 AM</time><i></i><div><h3>Wedding ceremony</h3><p>Exchange of vows</p></div></article><article><time>12:30 PM</time><i></i><div><h3>Wedding lunch</h3><p>With love and fellowship</p></div></article><article><time>7:00 PM</time><i></i><div><h3>Reception</h3><p>An evening to remember</p></div></article></div></section>
<section className="section venue" id="venue"><div className="orn"><span>⌖</span></div><p className="kicker">THE CELEBRATION</p><h2>Venue</h2><div className="venue-card" data-tilt><span>WEDDING RECEPTION</span><h3>The Ivory Hall</h3><p>Kochi, Kerala<br /><small>Illustrative venue for this demo</small></p><a className="pill" href="https://www.google.com/maps/search/?api=1&query=Kochi%2C+Kerala" target="_blank" rel="noopener">View Sample Map</a></div></section>
<section className="section" id="dress"><div className="orn"><span>❧</span></div><p className="kicker">A TOUCH OF ELEGANCE</p><h2>Dress Code</h2><div className="swatches" aria-label="Emerald, champagne, ivory and taupe color palette"><div style={{'--sw':'#21493c'}}></div><div style={{'--sw':'#c2a46c'}}></div><div style={{'--sw':'#e7dcca'}}></div><div style={{'--sw':'#806f5c'}}></div></div><h3>Women</h3><p className="body-copy">Elegant formal wear in graceful, muted tones.</p><h3>Men</h3><p className="body-copy">Classic formal or traditional attire.</p></section>
<section className="section" id="events"><div className="orn"><span>❦</span></div><p className="kicker">BEFORE THE BIG DAY</p><h2>Pre-Wedding Events</h2><div className="event"><div><strong>19</strong><span>FEB</span></div><article><h3>Family Gathering</h3><p>Friday · 6:00 PM<br />A joyful evening with our loved ones.</p></article></div><div className="event"><div><strong>20</strong><span>FEB</span></div><article><h3>Wedding Blessing</h3><p>Saturday · 9:30 AM<br />Join us in prayer and celebration.</p></article></div></section>
<section className="section" id="gifts"><div className="orn"><span>♡</span></div><p className="kicker">WITH GRATITUDE</p><h2>Gifts</h2><p className="body-copy">Your love, blessings and presence are the greatest gifts we could ever ask for.</p><div className="divider"><span>❦</span></div></section>
<section className="farewell ornamented"><div><p className="kicker">WE LOOK FORWARD TO SEEING YOU</p><h2>With love,<br />Daniel & Anna</h2><p>We thank you for being part of our story.</p><div className="divider"><span>❦</span></div><ShareButton/><span className="demo">Concept invitation by Zynex Solutions · Fictional couple and event</span></div></section>
</main>
<Opening opened={opened} openInvitation={openInvitation} coupleImage={heroPortrait}/>
<MusicButton/><button id="returnTop" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label="Return to top" className="floating top" type="button">⌃</button>

</div>

  );
}
