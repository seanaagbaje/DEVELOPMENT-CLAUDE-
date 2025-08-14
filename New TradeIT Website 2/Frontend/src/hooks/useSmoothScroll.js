// Add this to a new file: hooks/useSmoothScroll.js

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const useSmoothScroll = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Add smooth scroll CSS
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Custom scrollbar styles
    const style = document.createElement('style');
    style.innerHTML = `
      /* Smooth scrolling */
      html {
        scroll-behavior: smooth;
        scroll-padding-top: 80px; /* Adjust for your header height */
      }
      
      /* Better scrollbar */
      ::-webkit-scrollbar {
        width: 12px;
      }
      
      ::-webkit-scrollbar-track {
        background: #f1f1f1;
      }
      
      ::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 6px;
        transition: background 0.3s;
      }
      
      ::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
      
      /* Mobile smooth scroll */
      @media (max-width: 768px) {
        html {
          -webkit-overflow-scrolling: touch;
        }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Smooth scroll function
  const scrollTo = (target, duration = 800) => {
    const element = typeof target === 'string' 
      ? document.querySelector(target)
      : target;
      
    if (!element) return;

    const headerOffset = 80;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
    const startPosition = window.pageYOffset;
    const distance = offsetPosition - startPosition;
    let startTime = null;

    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const run = ease(timeElapsed, startPosition, distance, duration);
      window.scrollTo(0, run);
      if (timeElapsed < duration) requestAnimationFrame(animation);
    };

    const ease = (t, b, c, d) => {
      // easeInOutQuad
      t /= d / 2;
      if (t < 1) return c / 2 * t * t + b;
      t--;
      return -c / 2 * (t * (t - 2) - 1) + b;
    };

    requestAnimationFrame(animation);
  };

  // Handle hash changes
  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) scrollTo(element);
      }, 100);
    }
  }, [hash]);

  // Handle route changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return { scrollTo };
};

// Usage in your components:
/*
import { useSmoothScroll } from './hooks/useSmoothScroll';

function MyComponent() {
  const { scrollTo } = useSmoothScroll();
  
  return (
    <button onClick={() => scrollTo('#section2')}>
      Scroll to Section 2
    </button>
  );
}
*/