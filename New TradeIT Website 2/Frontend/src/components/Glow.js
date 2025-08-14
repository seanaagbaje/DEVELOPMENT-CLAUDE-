import { Box } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./Glow.module.css";

const Glow = ({ className = "" }) => {
  return (
    <Box className={[styles.glow, className].join(" ")}>
      <Box className={styles.review}>
        <Box className={styles.monthlyWrapper}>
          <Box className={styles.monthly}>Monthly</Box>
        </Box>
      </Box>
      <Box className={styles.review1}>
        <Box className={styles.monthlyWrapper}>
          <Box className={styles.monthly}>Yearly</Box>
        </Box>
      </Box>
      <img className={styles.glowIcon} loading="lazy" alt="" src="/glow.svg" />
    </Box>
  );
};

Glow.propTypes = {
  className: PropTypes.string,
};

export default Glow;
