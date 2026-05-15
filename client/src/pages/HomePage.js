import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight, FiStar, FiUsers, FiAward, FiTrendingUp, FiCheck,
  FiBook, FiClock, FiShield, FiTarget, FiZap, FiPhone
} from 'react-icons/fi';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import api from '../utils/api';

/* ─── animated counter ─── */
function Counter({ target, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      let start = 0;
      const step = target / (duration / 16);
      const timer = setInterval(() => {
        start += step;
        if (start >= target) { setCount(target); clearInterval(timer); }
        else setCount(Math.floor(start));
      }, 16);
    });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── course cards data ─── */
const COURSES = [
  { icon: '📘', title: '10th Commerce', desc: 'Strong foundation in commerce fundamentals', badge: 'School', color: 'from-blue-500 to-blue-700', features: ['Accounts', 'Economics', 'Maths'] },
  { icon: '📗', title: '11th Commerce', desc: 'Comprehensive stream introduction', badge: 'School', color: 'from-emerald-500 to-emerald-700', features: ['Accountancy', 'Business Studies', 'Economics'] },
  { icon: '📕', title: '12th Commerce', desc: 'Board exam mastery & results', badge: 'School', color: 'from-rose-500 to-rose-700', features: ['Accounts', 'BST', 'Economics'] },
  { icon: '🎓', title: 'BCom / MCom', desc: 'Graduate & Post-grad excellence', badge: 'Degree', color: 'from-violet-500 to-violet-700', features: ['Cost Accounting', 'Taxation', 'Auditing'] },
  { icon: '💼', title: 'BBA', desc: 'Business administration mastery', badge: 'Degree', color: 'from-orange-500 to-orange-700', features: ['Management', 'Marketing', 'Finance'] },
  { icon: '⭐', title: 'CA Foundation', desc: 'Gateway to Chartered Accountancy', badge: 'Professional', color: 'from-yellow-500 to-yellow-700', features: ['Accounts', 'Law', 'Maths'] },
  { icon: '🏆', title: 'CA Intermediate', desc: 'ICAI intermediate level coaching', badge: 'Professional', color: 'from-teal-500 to-teal-700', features: ['Advanced Accounts', 'SFM', 'Audit'] },
  { icon: '📊', title: 'CMA / CS', desc: 'Management & Company Secretary', badge: 'Professional', color: 'from-indigo-500 to-indigo-700', features: ['CMA', 'CS Foundation', 'Executive'] },
];

const WHY_US = [
  { icon: <FiStar className="text-gold-500 text-2xl" />, title: 'Expert Faculty', desc: '15+ years of experienced commerce educators led by Vikram Rathore Sir' },
  { icon: <FiTarget className="text-primary-500 text-2xl" />, title: 'Result-Oriented', desc: '95%+ students achieve distinction every year with our proven methods' },
  { icon: <FiUsers className="text-emerald-500 text-2xl" />, title: 'Personal Attention', desc: 'Small batch sizes ensure every student gets individual focus' },
  { icon: <FiZap className="text-violet-500 text-2xl" />, title: 'Smart Test Series', desc: 'AI-powered mock tests with instant results and performance analytics' },
  { icon: <FiShield className="text-rose-500 text-2xl" />, title: 'Trusted by Parents', desc: '10,000+ families trust D\'s Education for their children\'s future' },
  { icon: <FiTrendingUp className="text-teal-500 text-2xl" />, title: 'Proven Track Record', desc: 'Consistent top results in boards and professional exams since 2010' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', course: '12th Commerce', text: 'Vikram Sir\'s teaching style is exceptional. I scored 97% in Accountancy thanks to D\'s Education\'s structured approach.', stars: 5, avatar: 'PS' },
  { name: 'Rahul Gupta', course: 'CA Foundation', text: 'The test series here is unmatched. The instant feedback and ranking system kept me motivated throughout my preparation.', stars: 5, avatar: 'RG' },
  { name: 'Anjali Mehta', course: 'BCom', text: 'Small batch sizes made all the difference. I never hesitated to ask doubts and always got personalized attention.', stars: 5, avatar: 'AM' },
  { name: 'Karan Verma', course: '11th Commerce', text: 'The mock exam system is brilliant. Knowing my rank among peers pushed me to study harder every single day.', stars: 5, avatar: 'KV' },
];

const FEE_PLANS = [
  { title: 'School Courses', price: '₹8,000', period: '/year', features: ['All subjects included', 'Weekly tests', 'Study material', 'Doubt sessions'], color: 'primary' },
  { title: 'Degree Courses', price: '₹12,000', period: '/year', features: ['All subjects included', 'Mock exams', 'Notes + recordings', 'Parent updates'], popular: true, color: 'gold' },
  { title: 'CA / CMA / CS', price: '₹20,000', period: '/year', features: ['Expert faculty', 'Full syllabus', 'Test series', 'Result tracking'], color: 'primary' },
];

export default function HomePage() {
  const [toppers, setToppers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [settings, setSettings] = useState({
    hero_title: "Shape Your Future with India's Best Commerce Coaching",
    hero_subtitle: "D's Education provides results-driven coaching for 11th, 12th, BCom, BBA, CA, CMA, and CS with a focus on conceptual clarity and success.",
    stat_students: "5000",
    stat_selections: "1500",
    stat_experience: "15"
  });
  const [latestBlogs, setLatestBlogs] = useState([]);

  useEffect(() => {
    api.get('/toppers').then(r => setToppers(r.data.slice(0, 6))).catch(() => { });
    api.get('/batches?status=upcoming').then(r => setBatches(r.data.slice(0, 4))).catch(() => { });
    api.get('/settings/public').then(r => {
      if (Object.keys(r.data).length > 0) setSettings(prev => ({ ...prev, ...r.data }));
    }).catch(() => { });
    api.get('/blogs').then(r => setLatestBlogs(r.data.slice(0, 3))).catch(() => { });

    // Scroll reveal
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    document.querySelectorAll('.scroll-reveal').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <div className="min-h-screen font-body">
      <Navbar />

      {/* ═══════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════ */}
      <section className="relative min-h-screen bg-hero-gradient flex items-center overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <div key={i} className="particle" style={{
              left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
              width: `${Math.random() * 6 + 2}px`, height: `${Math.random() * 6 + 2}px`,
              animationDelay: `${Math.random() * 6}s`, animationDuration: `${Math.random() * 4 + 6}s`,
              opacity: Math.random() * 0.5 + 0.1,
            }} />
          ))}
          <div className="absolute top-20 right-10 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-10 w-64 h-64 bg-gold-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-600/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-6">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-green-300 text-sm font-medium">New Batches Starting Soon</span>
              </div>
              <h1 className="font-display text-5xl md:text-6xl xl:text-7xl text-white font-bold leading-tight mb-6">
                Shape Your{' '}
                <span className="gradient-text">Future</span>{' '}
                in Commerce
              </h1>
              <p className="text-primary-200 text-xl leading-relaxed mb-8 max-w-xl">
                India's most trusted Commerce Coaching by <strong className="text-white">Vikram Rathore Sir</strong>.
                Result-driven education with proven methodology and personal attention.
              </p>
              <div className="flex flex-wrap gap-4 mb-10">
                <Link to="/batches" className="btn-gold text-base px-8 py-4 shadow-lg hover:shadow-yellow-500/20">
                  Join Now <FiArrowRight />
                </Link>
                <Link to="/courses" className="glass border border-white/20 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all flex items-center gap-2">
                  <FiBook /> View Courses
                </Link>
              </div>
              {/* Trust badges */}
              <div className="flex flex-wrap gap-6">
                {[
                  { value: '1000+', label: 'Students Trained' },
                  { value: '95%', label: 'Pass Rate' },
                  { value: '15+', label: 'Years Experience' },
                ].map(b => (
                  <div key={b.label} className="text-center">
                    <div className="text-2xl font-bold text-white">{b.value}</div>
                    <div className="text-primary-300 text-xs">{b.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — floating card */}
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="glass rounded-3xl p-8 max-w-sm animate-float shadow-glass">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 bg-gold-gradient rounded-2xl flex items-center justify-center text-2xl shadow-md">👨‍🏫</div>
                    <div>
                      <div className="text-white font-bold text-lg">Vikram Rathore Sir</div>
                      <div className="text-primary-300 text-sm">Director & Lead Faculty</div>
                    </div>
                  </div>
                  <div className="space-y-3 mb-6">
                    {['CA Foundation Expert', 'Commerce Board Specialist', '15+ Years Teaching', 'Author & Mentor'].map(t => (
                      <div key={t} className="flex items-center gap-2">
                        <FiCheck className="text-green-400 flex-shrink-0" />
                        <span className="text-white/80 text-sm">{t}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-dark rounded-xl p-3 text-center">
                      <div className="text-gold-400 text-xl font-bold">1000+</div>
                      <div className="text-white/60 text-xs">Students</div>
                    </div>
                    <div className="glass-dark rounded-xl p-3 text-center">
                      <div className="text-green-400 text-xl font-bold">97%</div>
                      <div className="text-white/60 text-xs">Top Results</div>
                    </div>
                  </div>
                </div>
                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 glass rounded-xl px-3 py-2 flex items-center gap-2">
                  <FiAward className="text-gold-400" />
                  <span className="text-white text-xs font-medium">Best Commerce Institute</span>
                </div>
                <div className="absolute -bottom-4 -left-4 glass rounded-xl px-3 py-2 flex items-center gap-2">
                  <span className="text-green-400 font-bold text-sm">AI</span>
                  <span className="text-white text-xs">Smart Exam Engine</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          EXAM SYSTEM HIGHLIGHT
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="scroll-reveal">
              <span className="badge bg-violet-100 text-violet-700 mb-4">Smart Technology</span>
              <h2 className="section-title">India's Smartest Exam Engine</h2>
              <p className="text-slate-600 text-lg mb-8 leading-relaxed">
                Our AI-powered exam system gives every student a unique question paper — preventing cheating and ensuring fair assessment.
              </p>
              <div className="space-y-4">
                {[
                  { icon: <FiZap className="text-violet-500" />, title: 'Give Mock Tests Anytime', desc: 'Access exams 24/7 from any device' },
                  { icon: <FiTrendingUp className="text-primary-500" />, title: 'Instant Results', desc: 'Know your score the moment you submit' },
                  { icon: <FiAward className="text-gold-500" />, title: 'AI-Based Ranking', desc: 'See your rank among all students in your course' },
                  { icon: <FiShield className="text-emerald-500" />, title: 'Anti-Cheating System', desc: 'Randomized questions & option shuffling every attempt' },
                ].map((f, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all">
                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">{f.icon}</div>
                    <div>
                      <div className="font-semibold text-slate-900">{f.title}</div>
                      <div className="text-slate-500 text-sm">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/login" className="btn-primary mt-6 px-8">Start Your Test <FiArrowRight /></Link>
            </div>
            {/* Visual */}
            <div className="scroll-reveal">
              <div className="bg-gradient-to-br from-slate-900 to-primary-900 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1.5">
                    {['bg-rose-500', 'bg-yellow-500', 'bg-green-500'].map(c => <div key={c} className={`w-3 h-3 rounded-full ${c}`} />)}
                  </div>
                  <span className="text-slate-400 text-xs font-mono">DS Exam Engine v2.0</span>
                </div>
                <div className="glass rounded-2xl p-5 mb-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-white font-semibold">Q.23 of 50</span>
                    <div className="flex items-center gap-2 bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full text-sm font-mono">
                      <FiClock /> 32:14
                    </div>
                  </div>
                  <p className="text-white/90 text-sm leading-relaxed mb-4">
                    Which accounting concept states that revenue should be recognized when earned, regardless of when cash is received?
                  </p>
                  {['Accrual Concept', 'Cash Basis', 'Matching Principle', 'Going Concern'].map((opt, i) => (
                    <div key={i} className={`flex items-center gap-3 p-2.5 rounded-lg mb-2 cursor-pointer text-sm ${i === 0 ? 'bg-primary-500/30 border border-primary-400/50 text-primary-200' : 'text-white/70 hover:bg-white/5'}`}>
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i === 0 ? 'bg-primary-500 text-white' : 'bg-white/10 text-white/50'}`}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      {opt}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="glass-dark rounded-xl p-3 text-center">
                    <div className="text-emerald-400 font-bold text-lg">22</div>
                    <div className="text-white/40 text-xs">Correct</div>
                  </div>
                  <div className="glass-dark rounded-xl p-3 text-center">
                    <div className="text-rose-400 font-bold text-lg">1</div>
                    <div className="text-white/40 text-xs">Wrong</div>
                  </div>
                  <div className="glass-dark rounded-xl p-3 text-center">
                    <div className="text-slate-400 font-bold text-lg">27</div>
                    <div className="text-white/40 text-xs">Left</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          COURSES SECTION
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-primary-100 text-primary-700 mb-3">Our Programs</span>
            <h2 className="section-title">Courses Offered</h2>
            <p className="section-subtitle">Comprehensive commerce education from school level to professional certification</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COURSES.map((c, i) => (
              <div key={i} className="card overflow-hidden scroll-reveal group cursor-pointer" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className={`bg-gradient-to-br ${c.color} p-6 text-center relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-white/5 group-hover:bg-white/10 transition-all" />
                  <div className="text-5xl mb-2 relative">{c.icon}</div>
                  <span className="badge bg-white/20 text-white text-xs">{c.badge}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-slate-900 mb-1.5">{c.title}</h3>
                  <p className="text-slate-500 text-sm mb-4">{c.desc}</p>
                  <ul className="space-y-1.5">
                    {c.features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-600">
                        <FiCheck className="text-primary-500 flex-shrink-0" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/batches" className="mt-4 flex items-center gap-1 text-primary-600 text-sm font-semibold hover:gap-2 transition-all">
                    Enroll Now <FiArrowRight className="text-xs" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/courses" className="btn-primary px-8">View All Courses <FiArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          WHY CHOOSE US
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-gold-100 text-gold-700 mb-3">Why D's Education</span>
            <h2 className="section-title">What Makes Us Different</h2>
            <p className="section-subtitle">More than a coaching institute — we're a complete education ecosystem</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_US.map((w, i) => (
              <div key={i} className="card p-6 flex gap-4 scroll-reveal group" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  {w.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 mb-1">{w.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          TOP RESULTS / TOPPERS
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-br from-primary-900 to-primary-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-gold-500/20 text-gold-400 mb-3">Hall of Fame</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">Our Toppers</h2>
            <p className="text-primary-300 text-lg">Students who made us proud with exceptional results</p>
          </div>
          {toppers.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {toppers.map((t, i) => (
                <div key={t.id || i} className="glass rounded-2xl p-4 text-center scroll-reveal group hover:bg-white/15 transition-all">
                  <div className="w-16 h-16 rounded-full bg-gold-gradient mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-white shadow-lg group-hover:scale-105 transition-transform">
                    {t.photo ? <img src={t.photo} alt={t.name} className="w-full h-full rounded-full object-cover" /> : t.name[0]}
                  </div>
                  <div className="text-white font-semibold text-sm">{t.name}</div>
                  <div className="text-primary-300 text-xs mt-0.5">{t.course}</div>
                  <div className="text-gold-400 font-bold text-lg mt-1">{t.marks}</div>
                  {t.rank && <div className="badge bg-gold-500/20 text-gold-400 text-xs mt-1">Rank #{t.rank}</div>}
                </div>
              ))}
            </div>
          ) : (
            /* Placeholder toppers */
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { name: 'Ananya S.', course: '12th Commerce', marks: '97%', rank: 'AIR 1', color: 'from-gold-500 to-orange-500' },
                { name: 'Rohan M.', course: 'CA Foundation', marks: '85%', rank: 'State 3', color: 'from-emerald-500 to-teal-600' },
                { name: 'Priya K.', course: '11th Commerce', marks: '96%', rank: 'School 1', color: 'from-violet-500 to-purple-600' },
                { name: 'Amit V.', course: 'BCom', marks: '91%', rank: 'Uni Top', color: 'from-rose-500 to-pink-600' },
                { name: 'Sneha R.', course: '10th Commerce', marks: '99%', rank: 'City 1', color: 'from-sky-500 to-blue-600' },
                { name: 'Dev P.', course: 'CA Inter', marks: '78%', rank: 'State 5', color: 'from-teal-500 to-emerald-600' },
              ].map((t, i) => (
                <div key={i} className="glass rounded-2xl p-4 text-center group hover:bg-white/15 transition-all">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${t.color} mx-auto mb-3 flex items-center justify-center text-xl font-bold text-white shadow-lg group-hover:scale-105 transition-transform`}>
                    {t.name[0]}
                  </div>
                  <div className="text-white font-semibold text-sm">{t.name}</div>
                  <div className="text-primary-300 text-xs mt-0.5">{t.course}</div>
                  <div className="text-gold-400 font-bold text-lg mt-1">{t.marks}</div>
                  <div className="badge bg-gold-500/20 text-gold-400 text-xs mt-1">{t.rank}</div>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Link to="/results" className="btn-gold px-8">View All Results <FiArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          NEW BATCHES
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-emerald-100 text-emerald-700 mb-3">Upcoming</span>
            <h2 className="section-title">New Batches Starting</h2>
            <p className="section-subtitle">Limited seats available — secure your spot today</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(batches.length > 0 ? batches : [
              { name: 'CA Foundation Batch A', course: { name: 'CA Foundation' }, startDate: new Date(Date.now() + 7 * 86400000), totalSeats: 30, enrolledStudents: 22, timing: '7:00 AM - 9:00 AM', mode: 'offline' },
              { name: '12th Commerce Morning', course: { name: '12th Commerce' }, startDate: new Date(Date.now() + 14 * 86400000), totalSeats: 35, enrolledStudents: 28, timing: '6:00 AM - 8:00 AM', mode: 'offline' },
              { name: 'BCom Weekend Batch', course: { name: 'BCom' }, startDate: new Date(Date.now() + 3 * 86400000), totalSeats: 25, enrolledStudents: 15, timing: 'Sat & Sun 10 AM', mode: 'hybrid' },
              { name: 'CMA Foundation Online', course: { name: 'CMA Foundation' }, startDate: new Date(Date.now() + 21 * 86400000), totalSeats: 40, enrolledStudents: 10, timing: '8:00 PM - 10:00 PM', mode: 'online' },
            ]).map((b, i) => {
              const studentsCount = b.students?.length ?? b.enrolledStudents?.length ?? b.enrolledStudents ?? 0;
              const seats = b.totalSeats - studentsCount;
              const urgency = seats <= 5 ? 'critical' : seats <= 10 ? 'low' : 'ok';
              return (
                <div key={b.id || i} className="card p-6 scroll-reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className={`badge text-xs mb-2 ${b.mode === 'online' ? 'bg-blue-100 text-blue-700' :
                          b.mode === 'hybrid' ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                        {b.mode || 'Offline'}
                      </span>
                      <h3 className="font-semibold text-slate-900">{b.name}</h3>
                      <p className="text-primary-600 text-sm">{b.course?.name}</p>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <FiClock className="text-slate-400" />
                      {b.timing || 'Timing TBD'}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <FiAward className="text-slate-400" />
                      Starts {new Date(b.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  {/* Seats bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Seats Available</span>
                      <span className={`font-semibold ${urgency === 'critical' ? 'text-rose-600' : urgency === 'low' ? 'text-orange-500' : 'text-emerald-600'}`}>
                        {seats} left
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className={`h-full rounded-full transition-all ${urgency === 'critical' ? 'bg-rose-500' : urgency === 'low' ? 'bg-orange-500' : 'bg-emerald-500'}`}
                        style={{ width: `${((b.totalSeats - seats) / b.totalSeats) * 100}%` }} />
                    </div>
                  </div>
                  <a href={`https://wa.me/919876543210?text=I want to enroll in ${b.name}`} target="_blank" rel="noreferrer"
                    className="w-full btn-primary justify-center text-sm py-2.5">
                    Enroll Now
                  </a>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Link to="/batches" className="btn-secondary px-8">View All Batches <FiArrowRight /></Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          TRUST STATS
      ═══════════════════════════════════════ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: <FiUsers className="text-primary-500" />, value: 1000, suffix: '+', label: 'Students Trained', color: 'primary' },
              { icon: <FiAward className="text-gold-500" />, value: 15, suffix: '+', label: 'Years of Excellence', color: 'gold' },
              { icon: <FiTrendingUp className="text-emerald-500" />, value: 95, suffix: '%', label: 'Pass Rate', color: 'emerald' },
              { icon: <FiStar className="text-violet-500" />, value: 500, suffix: '+', label: 'Top Results', color: 'violet' },
            ].map((stat, i) => (
              <div key={i} className="card p-6 text-center scroll-reveal">
                <div className="text-3xl mb-2 flex justify-center">{stat.icon}</div>
                <div className="font-display text-3xl font-bold text-slate-900">
                  <Counter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-slate-500 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          TESTIMONIALS
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-rose-100 text-rose-700 mb-3">Student Stories</span>
            <h2 className="section-title">What Our Students Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card p-6 scroll-reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex mb-3">
                  {[...Array(t.stars)].map((_, j) => <FiStar key={j} className="text-gold-500 fill-gold-500 text-sm" />)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-primary-gradient flex items-center justify-center bg-primary-600 text-white font-bold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{t.name}</div>
                    <div className="text-primary-600 text-xs">{t.course}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          LATEST ARTICLES
      ═══════════════════════════════════════ */}
      {latestBlogs.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 scroll-reveal">
              <div>
                <span className="badge bg-primary-100 text-primary-700 mb-3">Knowledge Hub</span>
                <h2 className="section-title mb-0">Latest Articles</h2>
              </div>
              <Link to="/blogs" className="text-primary-600 font-bold flex items-center gap-2 hover:gap-3 transition-all">
                View All Insights <FiArrowRight />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestBlogs.map((blog, i) => (
                <Link key={blog.id} to={`/blog/${blog.slug}`} className="group scroll-reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="rounded-2xl overflow-hidden mb-5 aspect-[16/10] bg-slate-100 shadow-lg">
                    {blog.image ? (
                      <img src={blog.image.startsWith('http') ? blog.image : blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-100"><FiBook size={40} /></div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-primary-600 uppercase tracking-wider mb-3">
                    {blog.category}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-3 group-hover:text-primary-600 transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                    {blog.excerpt || blog.content.replace(/<[^>]*>?/gm, '').substring(0, 100)}
                  </p>
                  <span className="text-slate-900 text-sm font-bold flex items-center gap-2 group-hover:gap-3 transition-all">
                    Read Article <FiArrowRight className="text-primary-500" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════
          FEES SECTION
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-14 scroll-reveal">
            <span className="badge bg-emerald-100 text-emerald-700 mb-3">Transparent Pricing</span>
            <h2 className="section-title">Affordable Fee Structure</h2>
            <p className="section-subtitle">No hidden charges. EMI options available for all courses.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEE_PLANS.map((plan, i) => (
              <div key={i} className={`card p-8 scroll-reveal relative ${plan.popular ? 'border-2 border-gold-400 shadow-card-hover' : ''}`} style={{ animationDelay: `${i * 0.1}s` }}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="badge bg-gold-500 text-white px-4">Most Popular</span>
                  </div>
                )}
                <h3 className="font-semibold text-slate-900 mb-3">{plan.title}</h3>
                <div className="flex items-end gap-1 mb-6">
                  <span className="font-display text-4xl font-bold text-primary-700">{plan.price}</span>
                  <span className="text-slate-400 mb-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <FiCheck className="text-emerald-500 flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <a href="https://wa.me/919876543210?text=I want to know more about fee structure" target="_blank" rel="noreferrer"
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all text-sm ${plan.popular ? 'btn-gold' : 'btn-secondary'
                    }`}>
                  Enquire Now <FiArrowRight />
                </a>
              </div>
            ))}
          </div>
          <p className="text-center text-slate-500 text-sm mt-8">
            💳 EMI options available | 🎓 Scholarships for meritorious students | 📞 Call for custom packages
          </p>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════ */}
      <section className="py-20 bg-hero-gradient relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-64 h-64 bg-gold-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-5">
            Ready to <span className="gradient-text">Transform</span> Your Future?
          </h2>
          <p className="text-primary-200 text-xl mb-10">
            Join D's Education today. Limited seats available in the next batch.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/batches" className="btn-gold px-10 py-4 text-base shadow-xl">
              Join D's Education Today <FiArrowRight />
            </Link>
            <a href="tel:+919876543210" className="glass text-white border border-white/20 px-10 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all flex items-center gap-2 text-base">
              <FiPhone /> Call Now
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
