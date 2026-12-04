import React from 'react';

/**
 * GuxiMascot - The cute, futuristic robot security companion of GuardX.
 * Features a white & cyan chassis, glowing cyan eyes with blink animation,
 * GuardX shield emblem, cyber antenna with pulsing beacon, and a cheerful waving arm.
 */
export default function GuxiMascot({
  size = 64,
  waving = true,
  className = '',
  isHovered = false,
  showAura = true,
}) {
  return (
    <div
      className={`relative select-none inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-label="Guxi - GuardX Security Mascot"
    >
      {/* Subtle Cyan Glow Aura */}
      {showAura && (
        <div
          className={`absolute inset-0 rounded-full bg-[#15BCDF]/20 blur-md transition-all duration-300 pointer-events-none ${
            isHovered ? 'scale-125 bg-[#15BCDF]/35' : 'scale-90'
          }`}
        />
      )}

      <svg
        viewBox="0 0 100 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 overflow-visible"
      >
        <defs>
          {/* Main White Metal Gradient */}
          <linearGradient id="guxiBodyGrad" x1="20" y1="10" x2="80" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>

          {/* Cyan Energy Gradient */}
          <linearGradient id="guxiCyanGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38E1FF" />
            <stop offset="50%" stopColor="#15BCDF" />
            <stop offset="100%" stopColor="#0891B2" />
          </linearGradient>

          {/* Visor Dark Glass Gradient */}
          <linearGradient id="guxiVisorGrad" x1="50" y1="26" x2="50" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A1118" />
            <stop offset="100%" stopColor="#16222F" />
          </linearGradient>

          {/* Glow Filters */}
          <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#15BCDF" floodOpacity="0.8" />
          </filter>

          <filter id="beaconGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#38E1FF" floodOpacity="0.9" />
          </filter>
        </defs>

        {/* --- ANTI-GRAVITY HOVER THRUSTER GLOW --- */}
        <ellipse cx="50" cy="98" rx="14" ry="4" fill="#15BCDF" opacity="0.4" filter="url(#cyanGlow)" />
        <ellipse cx="50" cy="97" rx="9" ry="2.5" fill="#38E1FF" opacity="0.7" />

        {/* --- ANTENNA --- */}
        <path d="M50 17 L50 8" stroke="#15BCDF" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="7" r="3.5" fill="#38E1FF" filter="url(#beaconGlow)" className="guxi-beacon" />

        {/* --- EAR PODS (Headphones/Audio sensors) --- */}
        {/* Left Ear */}
        <rect x="18" y="27" width="5" height="15" rx="2.5" fill="#15BCDF" />
        <rect x="20" y="30" width="3" height="9" rx="1.5" fill="#FFFFFF" />

        {/* Right Ear */}
        <rect x="77" y="27" width="5" height="15" rx="2.5" fill="#15BCDF" />
        <rect x="77" y="30" width="3" height="9" rx="1.5" fill="#FFFFFF" />

        {/* --- ROBOT HEAD --- */}
        <rect
          x="22"
          y="16"
          width="56"
          height="38"
          rx="18"
          fill="url(#guxiBodyGrad)"
          stroke="#15BCDF"
          strokeWidth="1.8"
        />

        {/* Visor */}
        <rect
          x="28"
          y="23"
          width="44"
          height="24"
          rx="10"
          fill="url(#guxiVisorGrad)"
          stroke="#0F172A"
          strokeWidth="1"
        />

        {/* Visor Glare / Sheen */}
        <path
          d="M32 26 C38 24, 62 24, 68 26"
          stroke="#FFFFFF"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.3"
        />

        {/* Glowing Cyan Eyes */}
        <g className="guxi-eyes" filter="url(#cyanGlow)">
          {/* Left Eye */}
          <rect x="37" y="31" width="6.5" height="8.5" rx="3.25" fill="#38E1FF" className="guxi-eye-left" />
          <circle cx="39" cy="33" r="1.2" fill="#FFFFFF" opacity="0.9" />

          {/* Right Eye */}
          <rect x="56.5" y="31" width="6.5" height="8.5" rx="3.25" fill="#38E1FF" className="guxi-eye-right" />
          <circle cx="58.5" cy="33" r="1.2" fill="#FFFFFF" opacity="0.9" />
        </g>

        {/* Cheerful Cyan Cheeks */}
        <ellipse cx="33" cy="40" rx="2.5" ry="1.2" fill="#15BCDF" opacity="0.5" />
        <ellipse cx="67" cy="40" rx="2.5" ry="1.2" fill="#15BCDF" opacity="0.5" />

        {/* Cute Digital Smile */}
        <path
          d="M47 38.5 Q50 41 53 38.5"
          stroke="#38E1FF"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          filter="url(#cyanGlow)"
        />

        {/* --- ROBOT NECK CONNECTOR --- */}
        <rect x="44" y="54" width="12" height="4" rx="2" fill="#0891B2" />

        {/* --- ROBOT BODY --- */}
        <path
          d="M28 62 C28 57, 72 57, 72 62 L74 88 C74 93, 26 93, 26 88 Z"
          fill="url(#guxiBodyGrad)"
          stroke="#15BCDF"
          strokeWidth="1.8"
        />

        {/* Body Cyan Side Insets */}
        <path d="M29 65 L32 85" stroke="#15BCDF" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <path d="M71 65 L68 85" stroke="#15BCDF" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

        {/* Chest Plate Trim */}
        <rect x="36" y="62" width="28" height="23" rx="7" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />

        {/* GuardX Shield Emblem on Chest */}
        <g filter="url(#cyanGlow)">
          <path
            d="M50 66 L59 70 C59 77, 50 82, 50 82 C50 82, 41 77, 41 70 Z"
            fill="url(#guxiCyanGrad)"
          />
          {/* White Inner Checkmark/Shield Accent */}
          <path
            d="M46.5 73.5 L49 76 L54 71"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>

        {/* --- LEFT ARM (Resting gently) --- */}
        <g className="guxi-left-arm">
          <path
            d="M26 63 C20 67, 18 76, 21 82"
            stroke="url(#guxiBodyGrad)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="21" cy="82" r="3.5" fill="#15BCDF" />
          <circle cx="21" cy="82" r="2" fill="#FFFFFF" />
        </g>

        {/* --- RIGHT ARM (Waving Animation) --- */}
        <g className={`guxi-right-arm-group ${waving ? 'guxi-waving' : ''}`}>
          <path
            d="M74 63 C80 66, 85 64, 87 56"
            stroke="url(#guxiBodyGrad)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="87" cy="55" r="3.8" fill="#15BCDF" filter="url(#cyanGlow)" />
          {/* Cute robot mitten hand */}
          <circle cx="87" cy="55" r="2.2" fill="#FFFFFF" />
          <circle cx="89.5" cy="53" r="1.2" fill="#38E1FF" />
        </g>
      </svg>
    </div>
  );
}
