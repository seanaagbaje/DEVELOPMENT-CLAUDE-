import { Typography, Box, useMediaQuery, Button } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./MidSubHeader.module.css";

// Add the button styles
const buttonStyles = `
  .mid-apply-button {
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
    animation: metallicShine 8s linear infinite;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-top: 20px;
    position: relative;
    overflow: hidden;
    -webkit-background-clip: unset !important;
    background-clip: unset !important;
  }

  .mid-apply-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(202, 169, 125, 0.3);
    animation-duration: 4s;
  }

  .mid-apply-button:active {
    transform: translateY(0);
  }

  .mid-apply-button::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }

  .mid-apply-button:hover::before {
    left: 100%;
  }

  @keyframes metallicShine {
    0% {
      background-position: 150% center;
    }
    100% {
      background-position: -150% center;
    }
  }

  /* Responsive styles for mid apply button */
  @media screen and (max-width: 1024px) {
    .mid-apply-button {
      padding: 10px 28px;
      font-size: 17px;
      margin-top: 25px;
    }
  }

  @media screen and (max-width: 850px) {
    .mid-apply-button {
      padding: 10px 24px;
      font-size: 14px;
      margin-top: 20px;
    }
  }

  @media screen and (max-width: 480px) {
    .mid-apply-button {
      padding: 10px 20px;
      font-size: 16px;
      margin-top: 15px;
      width: 90%;
      max-width: 220px;
    }
  }

  @media screen and (max-width: 320px) {
    .mid-apply-button {
      padding: 8px 18px;
      font-size: 15px;
      width: 95%;
    }
  }
`;

const MidSubHeader = ({ className = "" }) => {
  // Add media query hooks for responsive rendering
  const isMobile = useMediaQuery('(max-width:480px)');
  const isTablet = useMediaQuery('(max-width:1024px)');

  const handleApplyClick = () => {
    // Add your application logic here
    console.log('Apply button clicked from MidSubHeader');
    // window.location.href = '/apply'; // Example redirect
    window.location.href = '/application-page';
  };

  return (
    <>
      {/* Add styles directly in the component */}
      <style>{buttonStyles}</style>
      
      <section className={[styles.midSubHeader, className].join(" ")}>
        <Box sx={{ position: 'relative', flex: '0 0 auto' }}>
          <img
            className={styles.webIcon}
            loading="lazy"
            alt="Web Interface Preview"
            src="/web@2x.png"
          />
          <img
            className={styles.mobileIcon}
            loading="lazy"
            alt="Mobile Interface Preview"
            src="/mobile@2x.png"
          />
        </Box>
        <Box
          className={styles.subheaderContent}
          sx={{
            width: isTablet ? '90%' : '50%',
            alignItems: isTablet ? 'center' : 'flex-start',
          }}
        >
          <Box
            className={styles.welcomeTitle}
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: isTablet ? 'center' : 'flex-start',
            }}
          >
            <Typography
              className={styles.welcomeToTradeitContainer}
              variant="inherit"
              component="h1"
              sx={{
                fontWeight: "400",
                lineHeight: isMobile ? "1.3" : isTablet ? "1.3" : "1.1",
                fontSize: isMobile ? "var(--font-size-6xl)" : isTablet ? "var(--font-size-12xl)" : '56px',
                textAlign: isTablet ? 'center' : 'left',
                width: '100%',
              }}
            >
              <span>Welcome to TradeIT</span>
              <Typography
                className={styles.accelerated}
                variant="inherit"
                component="span"
              >
                Accelerated
              </Typography>
            </Typography>
          </Box>

          <Box
            className={styles.theOnlyTrading}
            sx={{
              fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-base)" : "var(--font-size-xl)",
              lineHeight: isMobile ? "1.4" : isTablet ? "1.6" : "1.6",
              textAlign: isTablet ? 'center' : 'left',
              width: '100%',
              padding: isMobile ? '0 10px' : '0',
            }}
          >
            The Only Trading Education That Guarantees You Learn in 60 Days. We
            don't just teach trading. We reprogram your mind to understand like an
            elite trader.
          </Box>

          {/* Apply Now Button with proper styling */}
          <button 
            className="mid-apply-button"
            onClick={handleApplyClick}
            style={{
              alignSelf: isTablet ? 'center' : 'flex-start',
            }}
          >
            Apply&nbsp;&nbsp;Now
          </button>
        </Box>
        
        {/* Hidden elements kept for compatibility */}
        <img
          className={styles.hogwartWavesIcon}
          alt=""
          src="/hogwart-waves@2x.png"
        />
        <img className={styles.midSubHeaderChild} alt="" src="/ellipse-361.svg" />
        <Box className={styles.laptop} />
      </section>
    </>
  );
};

MidSubHeader.propTypes = {
  className: PropTypes.string,
};

export default MidSubHeader;