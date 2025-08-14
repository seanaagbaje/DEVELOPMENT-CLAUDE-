import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import styles from "./Footer.module.css";

const Footer = ({ className = "" }) => {
  const handleContactUs = () => {
    window.open('mailto:support@tradeitsolutions.com?subject=General Inquiry&body=Hello TradeIT Support,%0D%0A%0D%0AI have a question:%0D%0A%0D%0A', '_blank');
  };

  return (
     <footer className={[styles.footer, className].join(" ")}>
      <Box className={styles.container}>
        <Box className={styles.tradeitSoutions}>
          <Box className={styles.logoContainer}>
            <Link to="/">
              <Box className={styles.tradeItIlogo2Wrapper}>
                <img
                  className={styles.tradeItIlogo2}
                  loading="lazy"
                  alt="TradeIT Logo"
                  src="/trade-it-ilogo-2@2x.png"
                />
              </Box>
            </Link>
            <img
              className={styles.trademarkIcon}
              loading="lazy"
              alt="Trademark"
              src="/trademark.png"
            />
          </Box>
          <a href="https://www.tradeitsolutions.com" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.wwwtradeitsolutionscom}>
              www.tradeitsolutions.com
            </Box>
          </a>
          <Box className={styles.copyrightContainer}>
            
            <Box className={styles.tradeitSolutionsLlc}>
              2025 TradeIT Solutions, LLC
            </Box>
          </Box>
          <img
            className={styles.copyrightIcon}
            loading="lazy"
            alt=""
            src="/copyright@2x.png"
          />
          <img className={styles.appStoreIcon} alt="" src="/app-store@2x.png" />
          <img
            className={styles.googlePlayStore}
            alt=""
            src="/google-play-store@2x.png"
          />
        </Box>
        <Box className={styles.offerings}>
          <Typography
            className={styles.offerings1}
            variant="inherit"
            component="b"
            sx={{ fontSize: "var(--font-size-xl-7)", fontWeight: "700" }}
          >
            Offerings
          </Typography>
          <Link to="/plan-page" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.freeTradingPlan}>Free Trading Plan</Box>
          </Link>
          <Link to="/accelerated" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.tradeitAccelerated}>TradeIT Accelerated</Box>
          </Link>
          <Box className={styles.tradeitAccelerated1}>TradeIT Accelerated</Box>
        </Box>
        <Box className={styles.company}>
          <Typography
            className={styles.company1}
            variant="inherit"
            component="b"
            sx={{ fontSize: "var(--font-size-xl-7)", fontWeight: "700" }}
          >
            Company
          </Typography>
          <Link to="/#mission-vision" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.freeTradingPlan}>Mission Statement</Box>
          </Link>
          <Box 
            className={styles.termsCondition}
            onClick={handleContactUs}
            style={{ cursor: 'pointer' }}
          >
            Contact Us
          </Box>
          <Link to="/terms-conditions" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.termsCondition}>{`Terms & Conditions`}</Box>
          </Link>
          <Link to="/terms-conditions" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.termsCondition1}>{`Terms & Conditions`}</Box>
          </Link>
          <Link to="/terms-conditions" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Box className={styles.privacyPolicy}>Privacy Policy</Box>
          </Link>
        </Box>
        <Box className={styles.socialMedia}>
          <a href="https://x.com/tradeitsolution" target="_blank" rel="noopener noreferrer">
            <img
              className={styles.socialIcons}
              loading="lazy"
              alt="Twitter"
              src="/frame-23.svg"
            />
          </a>
          <a href="https://www.instagram.com/tradeitsolutions/" target="_blank" rel="noopener noreferrer">
            <img
              className={styles.instagramIcon}
              loading="lazy"
              alt="Instagram"
              src="/instagram.svg"
            />
          </a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
            <img
              className={styles.socialIcons1}
              loading="lazy"
              alt="Facebook"
              src="/frame-24.svg"
            />
          </a>
          <a href="https://www.linkedin.com/company/tradeit-solutions/" target="_blank" rel="noopener noreferrer">
            <img
              className={styles.socialIcons1}
              loading="lazy"
              alt="LinkedIn"
              src="/frame-25.svg"
            />
          </a>
        </Box>
        <Box className={styles.community}>
          <Typography
            className={styles.community1}
            variant="inherit"
            component="b"
            sx={{ fontWeight: "700" }}
          >
            Community
          </Typography>
          <Box className={styles.twitterInstagramFacebookContainer}>
            <Typography className={styles.twitter} variant="inherit">
              Twitter
            </Typography>
            <Typography className={styles.twitter} variant="inherit">
              Instagram
            </Typography>
            <Typography className={styles.twitter} variant="inherit">
              Facebook LinkedIn
            </Typography>
          </Box>
        </Box>
      </Box>
    </footer>
  );
};

Footer.propTypes = {
  className: PropTypes.string,
};

export default Footer;