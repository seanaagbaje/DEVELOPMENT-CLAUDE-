import React, { useState, useEffect } from "react";
import PropTypes from 'prop-types';
import { Box } from "@mui/material";
import Container from "../components/Container";
import FrameComponent from "../components/FrameComponent";
import Footer from "../components/Footer";
import Header from "../components/Header";
import styles from "./ApplicationPage.module.css";
import ScrollToBottomButton from '../components/ScrollToBottomButton';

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

const ApplicationPage = () => {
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

  return (
    <>
      {loading ? (
        <LogoPreloader onComplete={handlePreloaderComplete} />
      ) : (
        <Box className={styles.applicationPage}>
          <Header />
          <main className={styles.heroPage}>
            {/* Main content container with improved spacing */}
            <Box className={styles.mainContentWrapper}>
              <Box className={styles.containerWrapper}>
                <Container />
              </Box>
              <FrameComponent />
            </Box>
            
            <Footer />
            <ScrollToBottomButton showApplyText={true} />

          </main>
          {/* Career section - keeping this part but it's display:none in the CSS */}
          <Box className={styles.joinOurTeamNow}>
            <Box className={styles.joinOurTeamNowChild} />
            <img
              className={styles.joinOurTeamNowItem}
              alt=""
              src="/rectangle-33@2x.png"
            />
            <Box className={styles.joinUs}>Join us</Box>
            <Box className={styles.viewOurOpenPositions}>
              <Box className={styles.viewOpenPositions}>View open positions</Box>
            </Box>
            <Box className={styles.ifYouObsess}>
              If you obsess over shaping the future of finance, creativity and
              wealth creation, then we are looking for You!
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

export default ApplicationPage;