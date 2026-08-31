import React, { useState } from 'react';
import { PageTab } from '../types';
import {
  Home,
  User,
  Zap,
  FolderGit2,
  PhoneCall,
  Lock,
  Sparkles,
  Menu,
  X,
  SunMedium,
  CheckCircle2
} from 'lucide-react';

interface NavbarProps {
  activeTab: PageTab;
  setActiveTab: (tab: PageTab) => void;
  timeMode: 'sunset' | 'twilight' | 'golden';
  setTimeMode: (mode: 'sunset' | 'twilight' | 'golden') => void;
  discountText: string;
  availableForWork: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  timeMode,
  setTimeMode,
  discountText,
  availableForWork,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', label: 'Bosh sahifa', icon: <Home className="w-4 h-4" /> },
    { id: 'about', label: 'Men haqimda', icon: <User className="w-4 h-4" /> },
    { id: 'skills', label: "Ko'nikmalar", icon: <Zap className="w-4 h-4" />, badge: 'Stack' },
    { id: 'projects', label: 'Loyihalar', icon: <FolderGit2 className="w-4 h-4" />, badge: 'Portfolio' },
    { id: 'services_contact', label: 'Xizmatlar & Aloqa', icon: <PhoneCall className="w-4 h-4" />, badge: 'Arzon' },
  ];

  const handleTabClick = (tab: PageTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cycleTimeMode = () => {
    if (timeMode === 'sunset') setTimeMode('golden');
    else if (timeMode === 'golden') setTimeMode('twilight');
    else setTimeMode('sunset');
  };

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6 max-w-7xl mx-auto w-full transition-all">
      <style>{`
        @keyframes emberPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(255,90,30,.35), 0 0 45px rgba(255,40,10,.15); }
          50% { box-shadow: 0 0 32px rgba(255,120,40,.55), 0 0 70px rgba(255,60,15,.28); }
        }
        @keyframes flameShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes emberRise {
          0% { transform: translateY(0) scale(1); opacity: .8; }
          100% { transform: translateY(-24px) scale(.3); opacity: 0; }
        }
        @keyframes logoFlicker {
          0%, 100% { filter: drop-shadow(0 0 6px rgba(255,120,40,.7)); }
          45% { filter: drop-shadow(0 0 14px rgba(255,80,20,.95)); }
          55% { filter: drop-shadow(0 0 8px rgba(255,150,60,.6)); }
        }
        @keyframes activeGlowSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes sunSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes ctaHeat {
          0%, 100% { box-shadow: 0 0 14px rgba(255,140,30,.55), inset 0 0 10px rgba(255,255,255,.15); }
          50% { box-shadow: 0 0 26px rgba(255,90,20,.85), inset 0 0 14px rgba(255,255,255,.25); }
        }
        .ember-particle {
          position: absolute;
          bottom: -2px;
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: radial-gradient(circle, #ffd27a, #ff5e1a);
          animation: emberRise 2.4s ease-in infinite;
          pointer-events: none;
        }
      `}</style>

      <div
        className="relative rounded-2xl px-4 py-2.5 sm:px-6 sm:py-3 flex items-center justify-between shadow-2xl border border-orange-500/25 overflow-hidden backdrop-blur-2xl"
        style={{
          background: 'linear-gradient(120deg, rgba(30,6,4,.75), rgba(60,10,5,.65), rgba(20,4,3,.75))',
          backgroundSize: '200% 200%',
          animation: 'flameShift 10s ease-in-out infinite, emberPulse 3.5s ease-in-out infinite',
        }}
      >
        {/* Ichki olov chizig'i - yuqori qirradan */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] opacity-70"
          style={{ background: 'linear-gradient(90deg, transparent, #ff7a2e, #ffce6b, #ff3d1a, transparent)' }}
        />

        {/* Chaqnab turadigan uchqun zarrachalar */}
        {[8, 22, 38, 54, 70, 86].map((left, i) => (
          <span
            key={i}
            className="ember-particle"
            style={{ left: `${left}%`, animationDelay: `${i * 0.4}s` }}
          />
        ))}

        {/* Brand & Coder Identity */}
        <div
          onClick={() => handleTabClick('home')}
          className="relative flex items-center space-x-3 cursor-pointer group z-10"
          id="nav-brand-logo"
        >
          <div className="relative">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border border-orange-400/50 text-white font-bold text-lg group-hover:scale-110 transition-transform duration-300"
              style={{
                background: 'linear-gradient(145deg, #3a0d05, #7a1c08)',
                animation: 'logoFlicker 2.2s ease-in-out infinite',
              }}
            >
              <span className="font-mono text-yellow-300 font-extrabold text-sm">14</span>
            </div>
            {availableForWork && (
              <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-[#1a0806]"></span>
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className="font-light uppercase italic tracking-widest text-sm sm:text-base text-white group-hover:text-yellow-200 transition-colors">
                <span
                  className="font-extrabold"
                  style={{
                    background: 'linear-gradient(90deg, #ffd76b, #ff7a2e, #ff3d1a)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundSize: '200% auto',
                    animation: 'flameShift 4s ease-in-out infinite',
                  }}
                >
                  TURSUNBOY
                </span>{' '}
                CODER
              </span>
              <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-orange-500/10 text-yellow-300 border border-orange-400/30">
                14 yosh • Dasturchi
              </span>
            </div>
            <span className="text-[11px] text-orange-100/60 font-mono flex items-center space-x-1">
              <span className="text-emerald-400">django</span> &bull; <span>fastapi</span> &bull; <span>react</span>
            </span>
          </div>
        </div>

        {/* Desktop 5 Page Navigation Links */}
        <nav
          className="hidden lg:flex items-center space-x-1.5 p-1 rounded-full border border-orange-500/20 z-10"
          id="desktop-nav-tabs"
          style={{ background: 'rgba(20,5,4,.5)' }}
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => handleTabClick(item.id)}
                className={`relative overflow-hidden px-4 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-all duration-300 ${
                  isActive
                    ? 'text-yellow-200 font-bold border border-orange-400/60'
                    : 'text-orange-100/70 hover:text-white hover:bg-white/5'
                }`}
                style={
                  isActive
                    ? {
                        background: 'linear-gradient(120deg, rgba(255,90,20,.35), rgba(255,40,10,.2))',
                        boxShadow: '0 0 16px rgba(255,100,30,.45)',
                      }
                    : undefined
                }
              >
                {isActive && (
                  <span
                    className="absolute inset-0 opacity-40"
                    style={{
                      background: 'linear-gradient(100deg, transparent, rgba(255,200,120,.5), transparent)',
                      animation: 'activeGlowSweep 2.4s ease-in-out infinite',
                    }}
                  />
                )}
                <span className="relative z-10">{item.icon}</span>
                <span className="relative z-10">{item.label}</span>
                {item.badge && !isActive && (
                  <span className="relative z-10 text-[9px] px-1.5 py-0.2 rounded-full bg-orange-500/15 text-yellow-300 font-mono">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Side Controls */}
        <div className="relative flex items-center space-x-2 sm:space-x-3 z-10">

          {/* Sunset Atmosphere cycle - aylanuvchi quyosh */}
          <button
            onClick={cycleTimeMode}
            title={`Atmosfera: ${timeMode === 'sunset' ? 'Quyosh botishi' : timeMode === 'golden' ? 'Oltin shafaq' : 'Binafsha shom'}`}
            className="p-2 rounded-full text-yellow-300 border border-orange-400/30 transition-all flex items-center justify-center group"
            style={{ background: 'rgba(255,110,30,.12)' }}
            id="btn-time-mode-toggle"
          >
            <SunMedium
              className="w-4 h-4"
              style={{ animation: 'sunSpin 6s linear infinite' }}
            />
          </button>

          {/* Quick Contact CTA Button - olovli tugma */}
          <button
            onClick={() => handleTabClick('services_contact')}
            id="btn-nav-contact"
            className="px-3.5 py-1.5 rounded-full font-bold flex items-center space-x-1.5 text-xs transition-all hover:scale-105"
            style={{
              background: 'linear-gradient(120deg, #ffce6b, #ff7a2e, #ff3d1a)',
              backgroundSize: '200% auto',
              color: '#1a0603',
              animation: 'flameShift 5s ease-in-out infinite, ctaHeat 2.4s ease-in-out infinite',
            }}
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bog'lanish</span>
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-full text-white border border-orange-400/30"
            style={{ background: 'rgba(255,90,20,.15)' }}
            id="btn-mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (5 pages) */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden mt-2 rounded-2xl p-3 border border-orange-500/25 shadow-2xl flex flex-col space-y-1 animate-in fade-in slide-in-from-top-3 duration-200 backdrop-blur-2xl"
          id="mobile-nav-menu"
          style={{
            background: 'linear-gradient(160deg, rgba(30,6,4,.9), rgba(50,9,5,.85))',
          }}
        >
          <div className="px-3 py-1.5 text-[11px] text-amber-400 font-mono flex items-center justify-between border-b border-orange-500/15 mb-1">
            <span>🔥 {discountText || '50% Arzon Narxlar'}</span>
            <span className="text-orange-200/50">5 Sahifali Portfolio</span>
          </div>
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`w-full px-4 py-2.5 rounded-xl text-left text-sm font-semibold flex items-center justify-between transition-colors ${
                  isActive
                    ? 'text-white font-bold shadow-md'
                    : 'text-orange-100/70 hover:text-white hover:bg-white/5'
                }`}
                style={
                  isActive
                    ? {
                        background: 'linear-gradient(90deg, #ff3d1a, #ff7a2e)',
                        boxShadow: '0 0 18px rgba(255,90,20,.5)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center space-x-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {isActive ? (
                  <CheckCircle2 className="w-4 h-4 text-amber-200" />
                ) : item.badge ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-orange-500/15 text-amber-300 font-mono">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};