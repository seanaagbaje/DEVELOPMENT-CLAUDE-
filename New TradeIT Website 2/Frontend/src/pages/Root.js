import { useState, useEffect } from "react";
import PropTypes from "prop-types";

import Header from "../components/Header";
import { HeroPage } from "./sections/HeroPage/HeroPage";
import { TradingPlan } from "./sections/TradingPlan/TradingPlan";
import { OverlapWrapper } from "./sections/OverlapWrapper/OverlapWrapper";
import { OverlapGroupWrapper } from "./sections/OverlapGroupWrapper/OverlapGroupWrapper";
import { Enhance } from "./sections/Enhance/Enhance";
import { Frame } from "./sections/Frame/Frame";
import { ContainerWrapper } from "./sections/ContainerWrapper/ContainerWrapper";
import Footer from "../components/Footer";
import ScrollToBottomButton from "../components/ScrollToBottomButton";

import AutoVideo from "../components/AutoVideo";

import "./sections/style.css";
import "./preloader.css";

/* ---------- tiny helpers ---------- */

const LogoFlashPreloader = ({ onComplete }) => {
  useEffect(() => {
    const t = setTimeout(onComplete, 1500);
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <div className="logo-flash-container">
      <img src="/trade-it-ilogo-1@2x.png" alt="TradeIT Logo" className="logo-flash" />
    </div>
  );
};
LogoFlashPreloader.propTypes = { onComplete: PropTypes.func.isRequired };

const SlidingDoor = ({ onComplete }) => {
  const [handlesVisible, setHandlesVisible] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const h1 = setTimeout(() => setHandlesVisible(true), 800);
    const h2 = setTimeout(() => setOpening(true), 2500);
    const done = setTimeout(onComplete, 4000);
    return () => [h1, h2, done].forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className="sliding-door-container">
      <div className={`door-panel door-left  ${opening ? "opening" : ""}`}>
        <div className={`door-handle handle-left  ${handlesVisible ? "visible" : ""}`} />
      </div>
      <div className={`door-panel door-right ${opening ? "opening" : ""}`}>
        <div className={`door-handle handle-right ${handlesVisible ? "visible" : ""}`} />
      </div>
    </div>
  );
};
SlidingDoor.propTypes = { onComplete: PropTypes.func.isRequired };

/* ---------- MAIN PAGE ---------- */

export default function Root() {
  const [stage, setStage] = useState("initial");  // initial | video | sliding-door
  const [loading, setLoading] = useState(true);
  const [flashOnly, setFlashOnly] = useState(false);

  /* ---------- Mobile-specific video preparation ---------- */
  useEffect(() => {
    // Prepare for video autoplay on mobile by enabling audio context
    const enableAudioContext = () => {
      // Create a dummy audio context to unlock autoplay
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContext.resume().then(() => {
        console.log('Audio context enabled for video autoplay');
      });
    };

    // Enable on any user interaction
    const enableOnInteraction = () => {
      enableAudioContext();
      document.removeEventListener('touchstart', enableOnInteraction);
      document.removeEventListener('click', enableOnInteraction);
    };

    document.addEventListener('touchstart', enableOnInteraction, { once: true });
    document.addEventListener('click', enableOnInteraction, { once: true });

    return () => {
      document.removeEventListener('touchstart', enableOnInteraction);
      document.removeEventListener('click', enableOnInteraction);
    };
  }, []);

  /* ---------- Play button removal ---------- */
  useEffect(() => {
    const removePlayButtons = () => {
      // Find all videos on the page
      const videos = document.querySelectorAll('video');
      
      videos.forEach(video => {
        // Force remove controls
        video.controls = false;
        video.removeAttribute('controls');
        
        // Force autoplay
        if (video.paused) {
          video.play().catch(() => {
            // If autoplay fails, retry on next user interaction
            const playOnInteraction = () => {
              video.play().catch(console.warn);
              document.removeEventListener('touchstart', playOnInteraction);
              document.removeEventListener('click', playOnInteraction);
            };
            
            document.addEventListener('touchstart', playOnInteraction, { once: true });
            document.addEventListener('click', playOnInteraction, { once: true });
          });
        }
        
        // Hide any shadow DOM controls that might appear
        const style = document.createElement('style');
        style.textContent = `
          video::-webkit-media-controls,
          video::-webkit-media-controls-panel,
          video::-webkit-media-controls-play-button,
          video::-webkit-media-controls-start-playback-button,
          video::-webkit-media-controls-overlay-play-button {
            display: none !important;
            opacity: 0 !important;
            pointer-events: none !important;
          }
        `;
        
        if (!document.head.querySelector('[data-video-controls="hidden"]')) {
          style.setAttribute('data-video-controls', 'hidden');
          document.head.appendChild(style);
        }
      });
    };

    // Run immediately
    removePlayButtons();
    
    // Run when DOM changes (in case videos are added dynamically)
    const observer = new MutationObserver(removePlayButtons);
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    // Cleanup
    return () => {
      observer.disconnect();
    };
  }, []);

  /* ---------- intro-flow state machine ---------- */
  useEffect(() => {
    const skip = sessionStorage.getItem("skipIntroVideo") === "true";
    if (skip) {
      sessionStorage.removeItem("skipIntroVideo");
      setFlashOnly(true);
      return;
    }

    const once  = sessionStorage.getItem("hasSeenIntroOnce");
    const twice = sessionStorage.getItem("hasSeenIntroTwice");

    if (!once) {
      sessionStorage.setItem("hasSeenIntroOnce", "true");
      setStage("video");
    } else if (!twice) {
      sessionStorage.setItem("hasSeenIntroTwice", "true");
      setStage("video");
    } else {
      setFlashOnly(true);
    }
  }, []);

  /* ---------- callbacks ---------- */
  const handleVideoEnded = () => {
    console.log('Video ended, transitioning to sliding door');
    setStage("sliding-door");
  };
  
  const handleSlidingCompleted = () => {
    console.log('Sliding door completed, loading main site');
    setLoading(false);
  };
  
  const handleFlashCompleted = () => {
    console.log('Flash completed, loading main site');
    setFlashOnly(false); 
    setLoading(false);
  };

  /* ---------- render ---------- */
  return (
    <>
      {loading && (
        <div className="preloader">
          {stage === "video" && (
            <AutoVideo
              src="/TradeIT_Opening.mp4"
              className="intro-video"
              onEnded={handleVideoEnded}
              loop={false}
              controls={false}
              preload="auto"
              style={{
                width: '100vw',
                height: '100vh',
                objectFit: 'cover'
              }}
            />
          )}

          {stage === "sliding-door" && (
            <SlidingDoor onComplete={handleSlidingCompleted} />
          )}

          {flashOnly && (
            <LogoFlashPreloader onComplete={handleFlashCompleted} />
          )}
        </div>
      )}

      {/* ---- main site ---- */}
      <div className="root">
        <Header />

        <div className="home-page">
          <div className="content-container">

            <section className="section hero-section">
              <HeroPage />
            </section>

            <section className="section enhance-section">
              <Enhance />
            </section>

            <section className="section container-wrapper-section">
              <ContainerWrapper />
            </section>

            <section className="section trading-plan-section">
              <TradingPlan />
            </section>

            <section className="section application-section">
              <OverlapWrapper />
            </section>

            <section className="section accelerator-section">
              <OverlapGroupWrapper />
            </section>

            <section className="section frame-section">
              <Frame />
            </section>

          </div>
        </div>

        <Footer />
        <ScrollToBottomButton />
      </div>
    </>
  );
}