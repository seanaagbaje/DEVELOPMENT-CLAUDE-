import React, { useState, useEffect } from "react";
import PropTypes from 'prop-types';
import { Typography, Box, Button } from "@mui/material";
import TheHarshTruth from "../components/TheHarshTruth";
import MidSubHeader from "../components/MidSubHeader";
import Truth from "../components/Truth";
import Truth1 from "../components/Truth1";
import Truth2 from "../components/Truth2";
import Footer from "../components/Footer";
import Glow from "../components/Glow";
import Header from "../components/Header";
import styles from "./Accelerated.module.css";
import ScrollToBottomButton from '../components/ScrollToBottomButton';

// Updated CSS styles to match MidSubHeader button
const highlightStyles = `
  .highlight {
    background: linear-gradient(
      120deg,
      #caa97d 0%,
      #caa97d 45%,
      #fff8e1 50%,
      #caa97d 55%,
      #caa97d 100%
    );
    background-size: 250% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: metallicShine 8s linear infinite;
  }

  @keyframes metallicShine {
    0% {
      background-position: 150% center;
    }
    100% {
      background-position: -150% center;
    }
  }

  .apply-button {
    background: linear-gradient(
      120deg,
      #caa97d 0%,
      #caa97d 45%,
      #fff8e1 50%,
      #caa97d 55%,
      #caa97d 100%
    );
    background-size: 250% auto;
    border: none;
    color: #1f1f29 !important;
    font-weight: 500; /* Changed from 700 to 500 to match MidSubHeader */
    font-family: var(--font-inter);
    padding: 16px 48px; /* Keep original size from Accelerated page */
    font-size: 18px; /* Keep original size from Accelerated page */
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    animation: metallicShine 8s linear infinite;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 30px; /* Keep original margin from Accelerated page */
    position: relative;
    overflow: hidden;
    -webkit-background-clip: unset !important; /* Added to match MidSubHeader */
    background-clip: unset !important; /* Added to match MidSubHeader */
  }

  .apply-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(202, 169, 125, 0.3);
    animation-duration: 4s;
  }

  .apply-button:active {
    transform: translateY(0);
  }

  .apply-button::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }

  .apply-button:hover::before {
    left: 100%;
  }

  /* Responsive styles for apply button - keeping original sizes from Accelerated page */
  @media screen and (max-width: 1024px) {
    .apply-button {
      padding: 14px 40px; /* Keep original Accelerated page sizes */
      font-size: 17px; /* Keep original Accelerated page sizes */
      margin-top: 25px; /* Keep original Accelerated page margins */
    }
  }

  @media screen and (max-width: 850px) {
    .apply-button {
      padding: 12px 36px; /* Keep original Accelerated page sizes */
      font-size: 16px; /* Keep original Accelerated page sizes */
      margin-top: 20px; /* Keep original Accelerated page margins */
    }
  }

  @media screen and (max-width: 480px) {
    .apply-button {
      padding: 12px 32px; /* Keep original Accelerated page sizes */
      font-size: 15px; /* Keep original Accelerated page sizes */
      margin-top: 15px; /* Keep original Accelerated page margins */
      width: 90%;
      max-width: 280px; /* Keep original Accelerated page max-width */
    }
  }

  @media screen and (max-width: 320px) {
    .apply-button {
      padding: 10px 28px; /* Keep original Accelerated page sizes */
      font-size: 14px; /* Keep original Accelerated page sizes */
      width: 95%;
    }
  }
`;

// Logo Preloader Component
const LogoPreloader = ({ onComplete }) => {
  useEffect(() => {
    // Show preloader for 1.5 seconds then call onComplete
    const timer = setTimeout(() => {
      onComplete();
    }, 1500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: '#1f1f29',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '200px',
        height: '200px'
      }}>
        <img 
          src="/trade-it-ilogo-1@2x.png" 
          alt="TradeIT Logo" 
          style={{
            width: '150px',
            height: 'auto',
            animation: 'logoFlash 1.5s ease-out forwards'
          }}
        />
      </div>
    </div>
  );
};

// Add PropTypes validation
LogoPreloader.propTypes = {
  onComplete: PropTypes.func.isRequired
};

const Accelerated = () => {
  const [loading, setLoading] = useState(true);
  
  // Create the keyframes style for the logo animation
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes logoFlash {
        0% {
          opacity: 0;
          transform: scale(0.8);
        }
        25% {
          opacity: 1;
          transform: scale(1.05);
        }
        40% {
          transform: scale(1);
        }
        85% {
          opacity: 1;
        }
        100% {
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handlePreloaderComplete = () => {
    setLoading(false);
  };

  const handleApplyClick = () => {
    // Add your application logic here
    // For example: redirect to application form, open modal, etc.
    console.log('Apply button clicked');
    // window.location.href = '/apply'; // Example redirect
     window.location.href = '/application-page';
  };

  return (
    <>
      {/* Add updated styles directly in the component */}
      <style>{highlightStyles}</style>
      
      {loading ? (
        <LogoPreloader onComplete={handlePreloaderComplete} />
      ) : (
        <Box className={styles.accelerated}>
          <main className={styles.heroPage}>
            <section className={styles.topHeader}>
              <img 
                src="/Insignia Shiny Gold.png" 
                alt="Insignia Shiny Gold" 
                style={{
                  width: '200px',
                  height: 'auto',
                  marginBottom: '20px'
                  
                }} 
              />
              <Typography
                className={`${styles.welcomeToTradeit} highlight`}
                variant="inherit"
                component="h1"
                sx={{ 
                  fontWeight: "600", 
                  letterSpacing: "-0.01em",
                  color: "#CAA97D" // Changed text color to CAA97D
                }}
              >
                Welcome to TradeIT Accelerated: The First University-Style Trading
                Education System.
              </Typography>
              <Box className={styles.ourPaidProgramContainer}>
                <Typography
                  className={styles.ourPaidProgram}
                  variant="inherit"
                >{`Our 60-day intensive residency program.`}</Typography>
                <Typography className={styles.ourPaidProgram} variant="inherit">
                  Designed to create the true trader in you. 
                </Typography>
              </Box>
              {/* Updated Apply Now button with matching styles */}
              <button 
                className="apply-button"
                onClick={handleApplyClick}
              >
                Apply&nbsp;&nbsp;Now
              </button>
            </section>
            <section className={styles.why}>
              <Typography
                className={styles.whyMostTradingContainer}
                variant="inherit"
                component="h1"
                sx={{ fontWeight: "600", lineHeight: "var(--font-size-45xl)" }}
              >
                <Typography 
                  className={`${styles.ourPaidProgram} highlight`} 
                  variant="inherit"
                  sx={{ display: 'inline-block' }}
                >
                  Why Most Trading Education Fails And What We've Rebuilt.
                </Typography>
              </Typography>
              <Box className={styles.onlineEducationIsntContainer}>
                <Typography
                  className={styles.onlineEducationIsnt}
                  variant="inherit"
                  sx={{ fontWeight: "500" }}
                >{`Online education isn't broken because of content it's broken because of depth. Most platforms can't measure true understanding or guide real progress. The result? Learners stay stuck, uncertain, and unprepared. `}</Typography>
                <Typography
                  className={styles.isThatThe}
                  variant="inherit"
                  sx={{ fontWeight: "800" }}
                >
                  Is that the journey you've been on?
                </Typography>
              </Box>
            </section>
            <TheHarshTruth />
            <MidSubHeader />
            <section className={styles.ourProducts}>
              <Truth />
              <Truth1 />
              <Truth2 />
            </section>
          </main>
          
          <Footer />
          <ScrollToBottomButton />
          <Glow />
          <Header />
        </Box>
      )}
    </>
  );
};

export default Accelerated;