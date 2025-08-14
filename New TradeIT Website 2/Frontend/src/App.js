import { Routes, Route, useNavigationType, useLocation } from "react-router-dom";
import { useEffect } from "react";

import Root from "./pages/Root";
import ApplicationPage from "./pages/ApplicationPage";
import Accelerated from "./pages/Accelerated";
import PlanPage from "./pages/PlanPage";
import TermsAndConditions from "./pages/TermsAndConditions";
import CareersPage from "./pages/CareersPage";
import CareersPage1 from "./pages/CareersPage1";

/* --------------------------------------------------------------- */
/* Helper: smooth-scroll + meta updates on route change            */
/* --------------------------------------------------------------- */
const ScrollRestorer = () => {
  const action = useNavigationType();
  const { pathname, hash } = useLocation();

  /* a) Scroll-to-top on new navigations (except browser "back/forward") */
  useEffect(() => {
    if (action !== "POP") {
      window.scrollTo(0, 0);
    }
  }, [action, pathname]);

  /* b) Hash-link support ( /#section-id ) */
  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) {
          const headerOffset = 80; // Adjust this based on your header height
          const elementPosition = el.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 100);
    }
  }, [hash]);

  /* --------------------------------------------------------------- */
  /* c) Dynamic <title> and meta-description (your original switch)  */
  /* --------------------------------------------------------------- */
  useEffect(() => {
    let title = "";
    let metaDescription = "";

    switch (pathname) {
      case "/":
        title = "TradeIT Solutions - Elite Trading Education Platform";
        metaDescription =
          "Join TradeIT Solutions, the first elite trading education platform built like a real university. Structured, strategic, and complete with real academic mentorship.";
        break;
      case "/application-page":
        title = "Application - TradeIT Solutions";
        metaDescription =
          "Apply to join TradeIT Solutions' elite trading education program and start your journey to trading mastery.";
        break;
      case "/accelerated":
        title = "Accelerated Program - TradeIT Solutions";
        metaDescription =
          "Fast-track your trading education with our accelerated program designed for ambitious traders.";
        break;
      case "/plan-page":
        title = "TradeIT Plan - TradeIT Solutions";
        metaDescription =
          "Choose the perfect trading education plan for your goals. Flexible options to fit your learning style and budget.";
        break;
      case "/terms-conditions":
        title = "Terms & Conditions - TradeIT Solutions";
        metaDescription =
          "Read our terms of service and privacy policy to understand how TradeIT Solutions protects and serves you.";
        break;
      case "/careers":
        title = "Careers - TradeIT Solutions";
        metaDescription =
          "Join our team at TradeIT Solutions. Explore exciting career opportunities in trading education and technology.";
        break;
      default:
        /* Dynamic career slug ( /careers/:jobId ) */
        if (pathname.startsWith("/careers/")) {
          title = "Career Opportunity - TradeIT Solutions";
          metaDescription =
            "Explore this exciting career opportunity at TradeIT Solutions and help us revolutionize trading education.";
        } else {
          /* Fallback */
          title = "TradeIT Solutions";
          metaDescription =
            "TradeIT Solutions - Elite Trading Education Platform.";
        }
    }

    /* Apply <title> */
    document.title = title;

    /* Apply / create <meta name="description"> */
    const tag =
      document.querySelector('head > meta[name="description"]') ??
      (() => {
        const m = document.createElement("meta");
        m.name = "description";
        document.head.appendChild(m);
        return m;
      })();

    tag.content = metaDescription;
  }, [pathname]);

  return null;
};

/* --------------------------------------------------------------- */
/* Smooth Scroll Enhancer                                          */
/* --------------------------------------------------------------- */
const SmoothScrollEnhancer = () => {
  useEffect(() => {
    // Add smooth scroll CSS
    const style = document.createElement('style');
    style.innerHTML = `
      /* Smooth scrolling */
      html {
        scroll-behavior: smooth;
        scroll-padding-top: 80px; /* Adjust based on your header height */
      }
      
      /* Enhanced scrollbar */
      ::-webkit-scrollbar {
        width: 12px;
      }
      
      ::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 10px;
      }
      
      ::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 10px;
        transition: background 0.3s ease;
      }
      
      ::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
      
      /* Firefox scrollbar */
      * {
        scrollbar-width: thin;
        scrollbar-color: #888 #f1f1f1;
      }
      
      /* Mobile smooth scroll */
      @media (max-width: 768px) {
        html {
          -webkit-overflow-scrolling: touch;
        }
        
        ::-webkit-scrollbar {
          width: 6px;
        }
      }
      
      /* Prevent horizontal scroll */
      body {
        overflow-x: hidden;
        max-width: 100vw;
      }
    `;
    document.head.appendChild(style);

    // Smooth scroll for programmatic navigation
    window.smoothScrollTo = (target, duration = 800) => {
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
        const run = easeInOutQuad(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
      };

      const easeInOutQuad = (t, b, c, d) => {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
      };

      requestAnimationFrame(animation);
    };

    // Handle all anchor clicks
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        window.smoothScrollTo(target);
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    };
  }, []);

  return null;
};

/* --------------------------------------------------------------- */
/* Main App component                                              */
/* --------------------------------------------------------------- */
export default function App() {
  return (
    <>
      <ScrollRestorer />
      <SmoothScrollEnhancer />

      <Routes>
        <Route path="/" element={<Root />} />
        <Route path="/application-page" element={<ApplicationPage />} />
        <Route path="/accelerated" element={<Accelerated />} />
        <Route path="/plan-page" element={<PlanPage />} />
        <Route path="/terms-conditions" element={<TermsAndConditions />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/careers/:jobId" element={<CareersPage1 />} />
      </Routes>
    </>
  );
}