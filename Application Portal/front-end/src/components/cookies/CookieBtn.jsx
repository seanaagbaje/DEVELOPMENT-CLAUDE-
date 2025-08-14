import React from 'react';
import { Cookie } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useCookies } from '../../hooks/useCookies';

const ALLOWED_PATHS = ['/']; // only show on the launching page (home). Add more if needed.

const CookieBtn = () => {
  const { pathname } = useLocation();
  const { showBanner, showModal, openModal, cookiesSet } = useCookies();

  const isOnLaunchingPage = ALLOWED_PATHS.includes(pathname);

  // Hide if:
  // - not on launching page
  // - banner is showing
  // - modal is open
  // - cookies already set/accepted
  if (!isOnLaunchingPage || showBanner || showModal || cookiesSet) return null;

  return (
    <button
      onClick={openModal}
      className="hidden md:flex fixed bottom-6 right-6 z-40 w-16 h-16
        bg-gradient-to-br from-blue-600 to-purple-600
        hover:from-blue-700 hover:to-purple-700
        text-white rounded-2xl shadow-2xl
        hover:shadow-blue-500/25 transition-all duration-300
        items-center justify-center group backdrop-blur-sm
        border border-white/20 hover:scale-105"
      aria-label="Cookie Preferences"
      title="Manage Cookie Preferences"
    >
      <Cookie
        size={24}
        className="transition-transform duration-300 group-hover:rotate-12"
      />
      {/* Floating indicator */}
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
    </button>
  );
};

export default CookieBtn;
