import { useCallback } from "react";
import { Typography, Box, Button } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./FrameComponent.module.css";

const FrameComponent = ({ className = "" }) => {
  const onApplyNowClick = useCallback(() => {
    // Please sync "Application 2" to the project
  }, []);

  return (
    <section className={[styles.applyContentWrapper, className].join(" ")}>
      <Box className={styles.applyContent}>
        <Box className={styles.applyContentInner}>
          <Box className={styles.applyTodaySeeIfYouQualiWrapper}>
            <Box className={styles.applyTodayContainer}>
              <Typography
                className={styles.applyToday}
                variant="inherit"
              >
                <span className={styles.applyTodayText}>Apply today</span> &{" "}
                <span className={styles.highlightText}>
                  see if we're a good fit.
                </span>
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box className={styles.applyNowWrapper}>
          <Button
            className={styles.applyNow}
            disableElevation
            variant="contained"
            onClick={onApplyNowClick}
          >
            <span className={styles.buttonText}>Apply now</span>
            <div className={styles.buttonShine}></div>
            <div className={styles.buttonGlow}></div>
          </Button>
        </Box>
      </Box>
    </section>
  );
};

FrameComponent.propTypes = {
  className: PropTypes.string,
};

export default FrameComponent;