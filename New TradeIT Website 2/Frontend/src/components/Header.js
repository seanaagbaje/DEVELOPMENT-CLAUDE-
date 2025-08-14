import { useCallback, useEffect, useState } from "react";
import { Box } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./Header.module.css";
import { useLocation, useNavigate } from "react-router-dom";

const Header = ({ className = "" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const onLogoContainerClick = useCallback(() => {
    sessionStorage.setItem("skipIntroVideo", "true");
    navigate("/");
    setMenuOpen(false);
  }, [navigate]);

  const onPlanClick = useCallback(() => {
    navigate("/plan-page");
    setMenuOpen(false);
  }, [navigate]);

  const onApplicationsClick = useCallback(() => {
    navigate("/application-page");
    setMenuOpen(false);
  }, [navigate]);

  const onAcceleratedClick = useCallback(() => {
    navigate("/accelerated");
    setMenuOpen(false);
  }, [navigate]);

  const onCareersClick = useCallback(() => {
    navigate("/careers");
    setMenuOpen(false);
  }, [navigate]);

  const onApplyNowClick = useCallback(() => {
    navigate("/application-page");
    setMenuOpen(false);
  }, [navigate]);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
    document.body.style.overflow = !menuOpen ? "hidden" : "visible";
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.body.style.overflow = "visible";
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && menuOpen) {
        setMenuOpen(false);
        document.body.style.overflow = "visible";
      }
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [menuOpen]);

  return (
    <Box
      className={`${styles.header} ${
        isVisible ? styles.visible : ""
      } ${className}`}
    >
      <Box className={styles.logo} onClick={onLogoContainerClick}>
        <img
          className={styles.tradeItIlogo1}
          alt="TradeIt Logo"
          src="/trade-it-ilogo-11@2x.png"
        />
      </Box>

      <nav className={styles.navigation}>
        <Box
          className={`${styles.homeLink} ${
            isActive("/") ? styles.active : ""
          }`}
          onClick={onLogoContainerClick}
        >
          <Box className={styles.home}>Home</Box>
        </Box>
        <Box
          className={`${styles.homeLink} ${
            isActive("/plan-page") ? styles.active : ""
          }`}
          onClick={onPlanClick}
        >
          <Box className={styles.home}>Plan</Box>
        </Box>
        <Box
          className={`${styles.homeLink} ${
            isActive("/accelerated") ? styles.active : ""
          }`}
          onClick={onAcceleratedClick}
        >
          <Box className={styles.home}>Accelerated</Box>
        </Box>

        <Box
          className={`${styles.homeLink} ${
            isActive("/application-page") ? styles.active : ""
          }`}
          onClick={onApplicationsClick}
        >
          <Box className={styles.home}>Applications</Box>
        </Box>

        <Box
          className={`${styles.homeLink} ${
            isActive("/careers") || isActive("/careers-page")
              ? styles.active
              : ""
          }`}
          onClick={onCareersClick}
        >
          <Box className={styles.home}>Careers</Box>
        </Box>
      </nav>

      <div className={styles.headerButtons}>
        <Box className={styles.login}>
          <Box className={styles.buttonText}>Student Login</Box>
        </Box>
        <button className={styles.signUp} onClick={onApplyNowClick}>
          <Box className={styles.buttonText}>Apply now</Box>
        </button>
      </div>

      <button
        className={`${styles.menuButton} ${menuOpen ? styles.open : ""}`}
        onClick={toggleMenu}
        aria-label="Toggle navigation menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`${styles.mobileNav} ${menuOpen ? styles.open : ""}`}>
        <div className={styles.mobileNavContent}>
          <Box
            className={`${styles.mobileLink} ${
              isActive("/") ? styles.active : ""
            }`}
            onClick={onLogoContainerClick}
          >
            <Box className={styles.mobileLinkText}>Home</Box>
          </Box>
          <Box
            className={`${styles.mobileLink} ${
              isActive("/plan-page") ? styles.active : ""
            }`}
            onClick={onPlanClick}
          >
            <Box className={styles.mobileLinkText}>Plan</Box>
          </Box>
          <Box
            className={`${styles.mobileLink} ${
              isActive("/accelerated") ? styles.active : ""
            }`}
            onClick={onAcceleratedClick}
          >
            <Box className={styles.mobileLinkText}>Accelerated</Box>
          </Box>

          <Box
            className={`${styles.mobileLink} ${
              isActive("/application-page") ? styles.active : ""
            }`}
            onClick={onApplicationsClick}
          >
            <Box className={styles.mobileLinkText}>Applications</Box>
          </Box>

          <Box
            className={`${styles.mobileLink} ${
              isActive("/careers") || isActive("/careers-page")
                ? styles.active
                : ""
            }`}
            onClick={onCareersClick}
          >
            <Box className={styles.mobileLinkText}>Careers</Box>
          </Box>

          <div className={styles.mobileButtonsContainer}>
            <button
              className={styles.mobileButton}
              onClick={() => setMenuOpen(false)}
            >
              <Box className={styles.mobileButtonText}>Student Login</Box>
            </button>
            <button className={styles.mobileButton} onClick={onApplyNowClick}>
              <Box className={styles.mobileButtonText}>Apply now</Box>
            </button>
          </div>
        </div>
      </div>
    </Box>
  );
};

Header.propTypes = {
  className: PropTypes.string,
};

export default Header;
