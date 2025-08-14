import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Typography, Box, useMediaQuery } from "@mui/material";
import "./style.css";

export const ContainerWrapper = () => {
  // Add media query hooks for TradeIQ responsive rendering
  const isMobile = useMediaQuery('(max-width:480px)');
  const isTablet = useMediaQuery('(max-width:1024px)');

  // Add custom CSS to fix the Application Process icon in mobile view + TradeIQ styles
  useEffect(() => {
    const customStyle = document.createElement('style');
    customStyle.innerHTML = `
      @media screen and (max-width: 576px) {
        .container-wrapper .tradeit-accelerated-5 {
          margin-left: 0 !important;
          margin-right: 10px !important;
        }
        .container-wrapper .tradeit-concierge {
          display: flex !important;
          flex-direction: row !important;
          justify-content: flex-start !important;
        }
      }

      /* TradeIQ Styles */
      .tradeiq-section {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        padding: 5px 0;
        box-sizing: border-box;
        position: relative;
        max-width: 100%;
        text-align: left;
        font-size: var(--font-size-37xl);
        color: var(--color-white);
        font-family: var(--font-manrope);
        gap: 20px;
      }

      .tradeiq-web-icon {
        height: auto;
        width: 430px;
        position: relative;
        border-radius: var(--br-mini);
        object-fit: cover;
        max-width: 100%;
        z-index: 0;
      }

      .tradeiq-ipad-container {
        position: relative;
        width: 300px;
        z-index: 2;
        filter: drop-shadow(0 0 40px rgba(109, 81, 176, 0.3)) 
                drop-shadow(0 0 80px rgba(88, 93, 239, 0.2))
                drop-shadow(0 0 120px rgba(124, 58, 237, 0.15));
      }

      .tradeiq-ipad-frame {
        width: 100%;
        height: auto;
        object-fit: cover;
        position: relative;
        z-index: 1;
      }

 .tradeiq-ipad-video {
  position: absolute;
  top: 6%;           /* precise alignment to match the frame */
  left: 5%;
  width: 90%;
  height: 83%;
  object-fit: cover;      /* ensures the video stretches to fit the frame */
  background-color: black;
  border-radius: 10px;
  z-index: 0;
}

      .tradeiq-accelerated {
        display: inline; /* Changed to inline to keep on same line */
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
        /* Reduced glow brightness */
        filter: drop-shadow(0 0 8px rgba(202, 169, 125, 0.3))
                drop-shadow(0 0 16px rgba(255, 248, 225, 0.2))
                drop-shadow(0 0 24px rgba(202, 169, 125, 0.15));
      }

      @keyframes tradeiqMetallicShine {
        0% {
          background-position: 150% center;
        }
        100% {
          background-position: -150% center;
        }
      }

      .tradeiq-welcome-container {
        margin: 0;
        height: auto;
        width: 100%;
        position: relative;
        display: inline-block;
        font-size: 56px;
        line-height: 1.1;
      }

      .tradeiq-welcome-title {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: flex-start;
        padding: 0px var(--padding-12xs);
      }

      .tradeiq-description {
        width: 100%;
        position: relative;
        font-size: var(--font-size-xl);
        line-height: 1.6;
        font-weight: 500;
        color: var(--color-silver-100);
        display: inline-block;
      }

      .tradeiq-content {
        width: 50%;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: flex-start;
        gap: 15px;
        max-width: 100%;
      }

      .tradeiq-apply-button {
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
        font-weight: 500;
        font-family: var(--font-inter);
        padding: 12px 32px;
        font-size: 18px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        animation: tradeiqMetallicShine 8s linear infinite;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-top: 20px;
        position: relative;
        overflow: hidden;
        -webkit-background-clip: unset !important;
        background-clip: unset !important;
      }

      .tradeiq-apply-button:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(202, 169, 125, 0.3);
        animation-duration: 4s;
      }

      .tradeiq-apply-button:active {
        transform: translateY(0);
      }

      .tradeiq-apply-button::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.5s;
      }

      .tradeiq-apply-button:hover::before {
        left: 100%;
      }

      /* Large Laptops and Desktops (1440px - 1600px) */
      @media screen and (max-width: 1600px) {
        .tradeiq-web-icon {
          height: auto;
          width: 430px;
        }
        
        .tradeiq-ipad-container {
          width: 280px;
          filter: drop-shadow(0 0 35px rgba(109, 81, 176, 0.25)) 
                  drop-shadow(0 0 70px rgba(88, 93, 239, 0.18))
                  drop-shadow(0 0 100px rgba(124, 58, 237, 0.12));
        }
        
        .tradeiq-welcome-container {
          font-size: 54px;
        }
        
        .tradeiq-description {
          font-size: var(--font-size-lg);
          line-height: 1.5;
        }
        
        .tradeiq-section {
          padding: 5px 0;
          gap: 15px;
        }
        
        .tradeiq-content {
          gap: 12px;
        }
      }

      /* Medium Laptops (1225px - 1440px) */
      @media screen and (max-width: 1525px) {
        .tradeiq-welcome-container {
          font-size: 50px;
        }
        
        .tradeiq-web-icon {
          width: 400px;
        }
        
        .tradeiq-ipad-container {
          width: 260px;
          filter: drop-shadow(0 0 30px rgba(109, 81, 176, 0.22)) 
                  drop-shadow(0 0 60px rgba(88, 93, 239, 0.16))
                  drop-shadow(0 0 90px rgba(124, 58, 237, 0.1));
        }
        
        .tradeiq-section {
          padding: 5px 0;
          gap: 10px;
        }
        
        .tradeiq-content {
          gap: 10px;
        }
      }

      /* Small Laptops (1024px - 1224px) */
      @media screen and (max-width: 1225px) {
        .tradeiq-welcome-container {
          font-size: 45px;
        }

        .tradeiq-description {
          font-size: var(--font-size-base);
          line-height: 1.5;
        }
        
        .tradeiq-web-icon {
          width: 360px;
        }
        
        .tradeiq-ipad-container {
          width: 240px;
          filter: drop-shadow(0 0 25px rgba(109, 81, 176, 0.2)) 
                  drop-shadow(0 0 50px rgba(88, 93, 239, 0.14))
                  drop-shadow(0 0 75px rgba(124, 58, 237, 0.08));
        }
        
        .tradeiq-section {
          padding: 5px 0;
          gap: 5px;
        }
        
        .tradeiq-content {
          gap: 8px;
        }
      }

      /* Tablets and iPads (768px - 1023px) */
      @media screen and (max-width: 1024px) {
        .tradeiq-section {
          flex-direction: column;
          padding: 30px 15px;
          align-items: center;
        }
        
        .tradeiq-web-icon {
          width: 500px;
          max-width: 90%;
          order: 2;
          margin-top: 20px;
          margin-right: 0;
        }
        
        .tradeiq-ipad-container {
          width: 220px;
          position: relative;
          filter: drop-shadow(0 0 20px rgba(109, 81, 176, 0.18)) 
                  drop-shadow(0 0 40px rgba(88, 93, 239, 0.12))
                  drop-shadow(0 0 60px rgba(124, 58, 237, 0.08));
        }
        
        .tradeiq-content {
          width: 90%;
          order: 1;
          align-items: flex-start;
          text-align: left;
        }
        
        .tradeiq-welcome-container {
          font-size: var(--font-size-12xl);
          line-height: 1.3;
          text-align: left;
        }
        
        .tradeiq-welcome-title {
          display: flex;
          justify-content: flex-start;
          align-items: flex-start;
          width: 100%;
        }
        
        .tradeiq-description {
          text-align: left;
          font-size: var(--font-size-base);
          line-height: 1.6;
        }

        .tradeiq-apply-button {
          padding: 10px 28px;
          font-size: 17px;
          margin-top: 25px;
          align-self: flex-start;
        }
      }

      /* Large Mobile and Small Tablets (481px - 767px) */
      @media screen and (max-width: 850px) {
        .tradeiq-welcome-container {
          font-size: var(--font-size-10xl);
          line-height: 1.3;
          height: auto;
        }
        
        .tradeiq-web-icon {
          width: 450px;
          max-width: 95%;
        }
        
        .tradeiq-ipad-container {
          width: 200px;
          filter: drop-shadow(0 0 18px rgba(109, 81, 176, 0.16)) 
                  drop-shadow(0 0 35px rgba(88, 93, 239, 0.11))
                  drop-shadow(0 0 50px rgba(124, 58, 237, 0.07));
        }
        
        .tradeiq-description {
          font-size: var(--font-size-sm);
          line-height: 1.5;
          width: 100%;
        }
        
        .tradeiq-content {
          width: 95%;
          gap: 15px;
        }
        
        .tradeiq-section {
          padding: 25px 10px;
        }

        .tradeiq-apply-button {
          padding: 10px 24px;
          font-size: 14px;
          margin-top: 20px;
        }

        .tradeiq-ipad-video {
  position: absolute;
  top: 6%;           /* precise alignment to match the frame */
  left: 5%;
  width: 90%;
  height: 81.2%;
  object-fit: cover;      /* ensures the video stretches to fit the frame */
  background-color: black;
  border-radius: 10px;
  z-index: 0;
}
      }

      /* Mobile Phones (320px - 480px) */
      @media screen and (max-width: 480px) {
        .tradeiq-welcome-container {
          font-size: var(--font-size-6xl);
          line-height: 1.3;
          width: 100%;
          height: auto;
        }
        
        .tradeiq-web-icon {
          width: 320px;
          max-width: 95%;
          margin-top: 15px;
        }
        
        .tradeiq-ipad-container {
          width: 180px;
          filter: drop-shadow(0 0 15px rgba(109, 81, 176, 0.15)) 
                  drop-shadow(0 0 30px rgba(88, 93, 239, 0.1))
                  drop-shadow(0 0 45px rgba(124, 58, 237, 0.06));
        }
        
        .tradeiq-content {
          width: 100%;
          gap: 10px;
        }
        
        .tradeiq-description {
          font-size: var(--font-size-xs);
          line-height: 1.4;
          padding: 0 10px;
        }
        
        .tradeiq-section {
          padding: 20px 5px;
          flex-wrap: wrap;
        }
        
        .tradeiq-welcome-title {
          padding: 0 5px;
        }

        .tradeiq-apply-button {
          padding: 10px 20px;
          font-size: 16px;
          margin-top: 15px;
          width: 90%;
          max-width: 220px;
        }

        .tradeiq-ipad-video {
  position: absolute;
  top: 6%;           /* precise alignment to match the frame */
  left: 5%;
  width: 90%;
  height: 81.2%;
  object-fit: cover;      /* ensures the video stretches to fit the frame */
  background-color: black;
  border-radius: 10px;
  z-index: 0;
}
      }

      /* Extra Small Mobile Phones (< 320px) */
      @media screen and (max-width: 320px) {
        .tradeiq-welcome-container {
          font-size: var(--font-size-5xl);
          line-height: 1.2;
        }
        
        .tradeiq-web-icon {
          width: 280px;
          max-width: 95%;
        }
        
        .tradeiq-ipad-container {
          width: 160px;
          filter: drop-shadow(0 0 12px rgba(109, 81, 176, 0.14)) 
                  drop-shadow(0 0 25px rgba(88, 93, 239, 0.09))
                  drop-shadow(0 0 35px rgba(124, 58, 237, 0.05));
        }
        
        .tradeiq-description {
          font-size: 11px;
          line-height: 1.4;
        }

        .tradeiq-apply-button {
          padding: 8px 18px;
          font-size: 15px;
          width: 95%;
        }

        .tradeiq-ipad-video {
  position: absolute;
  top: 6%;           /* precise alignment to match the frame */
  left: 5%;
  width: 90%;
  height: 81.2%;
  object-fit: cover;      /* ensures the video stretches to fit the frame */
  background-color: black;
  border-radius: 10px;
  z-index: 0;
}
      }
    `;
    document.head.appendChild(customStyle);
    
    // Clean up function to remove the style when component unmounts
    return () => {
      if (customStyle && document.head.contains(customStyle)) {
        document.head.removeChild(customStyle);
      }
    };
  }, []);
// eslint-disable-next-line
  const handleApplyClick = () => {
    console.log('Apply button clicked from TradeIQ');
    window.location.href = '/application-page';
  };

  return (
    <>
      {/* Original three sections container */}
      <div className="container-wrapper">
        <div className="container-2">
          <div className="plan">
            <div className="tradeit-plan">
              <img
                className="tradeit-accelerated"
                alt="Tradeit plan icon"
                src="https://c.animaapp.com/4UCeG3Rb/img/tradeit-accelerated-borderless-1@2x.png"
              />
              <p className="tradeit-plan-get">
                <span className="text-wrapper-66">
                  TradeIT Plan
                  <br />
                </span>
                <span className="text-wrapper-67">
                  Get your own customized trading plan completely{" "}
                </span>
                <Link to="/plan-page" className="free-link">
                  <span className="text-wrapper-68">FREE</span>
                </Link>
              </p>
            </div>
          </div>
          
          <div className="tradeit-accelerated-wrapper">
            <div className="tradeit-accelerated-2">
              <img
                className="tradeit-accelerated-4"
                alt="Tradeit accelerated icon"
                src="https://c.animaapp.com/4UCeG3Rb/img/tradeit-accelerated-borderless-1-1@2x.png"
              />
              <div className="tradit-plan">
                <p className="tradeit-accelerated-3">
                  <span className="text-wrapper-66">
                    TradeIT Accelerated
                    <br />
                  </span>
                  <span className="text-wrapper-69">
                    Our custom curriculum designed to build traders in
                    60 days.
                  </span>
                </p>
              </div>
            </div>
          </div>
          
          <div className="tradeit-concierge-wrapper">
            <div className="tradeit-concierge">
              <img
                className="tradeit-accelerated-5"
                alt="Application process icon"
                src="https://c.animaapp.com/4UCeG3Rb/img/tradeit-accelerated-borderless-1-2@2x.png"
                style={{ marginLeft: 0 }} // Override inline to ensure consistency
              />
              <div className="application-process-wrapper">
                <p className="application-process">
                  <span className="text-wrapper-66">
                    Application Process
                    <br />
                  </span>
                  <span className="text-wrapper-67">
                    Apply for our accelerated residency program.
                    <br />
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TradeIQ section integrated directly */}
      <section className="tradeiq-section">
        <Box className="tradeiq-ipad-container">
          <img
            className="tradeiq-ipad-frame"
            loading="lazy"
            alt="iPad Frame"
            src="/ipadframe.png"
          />
          <video
  className="tradeiq-ipad-video"
  autoPlay          // OK for muted media
  loop
  muted             // *must* be present for autoplay on iOS
  playsInline       // React camel-cased attribute ✔
  preload="auto"          // lets Safari fetch headers early
  crossOrigin="anonymous" 
  controls={false}
      // avoids CORS errors on some CDNs
>
<source
  src="/tradeIQ.mp4"
  type='video/mp4; codecs="avc1.42E01E, mp4a.40.2"'
/>
  Your browser does not support the video tag.
</video>
        </Box>
        <Box
          className="tradeiq-content"
          sx={{
            width: isTablet ? '90%' : '50%',
            alignItems: 'flex-start',
          }}
        >
          <Box
            className="tradeiq-welcome-title"
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
            }}
          >
            <Typography
              variant="inherit"
              component="div"
              sx={{
                fontWeight: "400",
                lineHeight: "1.2",
                fontSize: isMobile ? "14px" : isTablet ? "16px" : '18px',
                textAlign: 'left',
                width: '100%',
                marginBottom: '4px',
                color: 'white',
              }}
            >
              Introducing
            </Typography>
            <Typography
              className="tradeiq-welcome-container"
              variant="inherit"
              component="h1"
              sx={{
                fontWeight: "400",
                lineHeight: isMobile ? "1.3" : isTablet ? "1.3" : "1.1",
                fontSize: isMobile ? "var(--font-size-6xl)" : isTablet ? "var(--font-size-12xl)" : '56px',
                textAlign: 'left',
                width: '100%',
                color: 'white',
              }}
            >
              <span>Trade</span>
              <Typography
                className="tradeiq-accelerated"
                variant="inherit"
                component="span"
                sx={{ marginLeft: '0px' }}
              >
                IQ
              </Typography>
            </Typography>
          </Box>

          <Box
            className="tradeiq-description"
            sx={{
              fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-base)" : "var(--font-size-xl)",
              lineHeight: isMobile ? "1.4" : isTablet ? "1.6" : "1.6",
              textAlign: 'left',
              width: '100%',
              padding: isMobile ? '0 10px' : '0',
            }}
          >
            Our custom 24/7 Artificial Intelligence assistant built to support you with all your trading needs. Whether you're clarifying a concept, refining a strategy, or planning your next move, TradeIQ is always ready to help.{" "}
            <span className="tradeiq-accelerated" style={{ fontSize: 'inherit' }}>
              Available exclusively to TradeIT Residents.
            </span>
          </Box>

          {/* No Apply Button - removed as requested */}
        </Box>
      </section>
    </>
  );
};