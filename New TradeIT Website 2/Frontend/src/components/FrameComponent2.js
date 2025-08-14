import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./FrameComponent2.module.css";

const FrameComponent2 = ({ className = "", placeholderHeight, frame10 }) => {
  const placeholderStyle = useMemo(() => {
    return {
      height: placeholderHeight,
    };
  }, [placeholderHeight]);

  return (
    <Box className={[styles.frameParent, className].join(" ")}>
      <Box className={styles.chartContentWrapper}>
        <Box className={styles.chartContent}>
          <Box className={styles.chartType}>
            <Box className={styles.forex}>
              <Box className={styles.charts}>Charts</Box>
            </Box>
            <Typography
              className={styles.chartDivination}
              variant="inherit"
              component="b"
              sx={{
                fontSize: "var(--font-size-xs)",
                lineHeight: "var(--font-size-sm-7)",
                letterSpacing: "0.02em",
                fontWeight: "700",
              }}
            >
              Chart Divination:
            </Typography>
            <Box className={styles.learnToRead}>
              Learn to read candlestick patterns and indicators, predicting
              market moves with increased precision.
            </Box>
          </Box>
          <Box className={styles.enrollment}>
            <Typography
              className={styles.placeholder}
              variant="inherit"
              component="b"
              sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
              style={placeholderStyle}
            >
              21.62%
            </Typography>
            <Box className={styles.ofStudentsAre}>
              Of students are enrolled in this course.
            </Box>
          </Box>
        </Box>
      </Box>
      <img className={styles.frameChild} alt="" src={frame10} />
      <Box className={styles.frameItem} />
    </Box>
  );
};

FrameComponent2.propTypes = {
  className: PropTypes.string,
  frame10: PropTypes.string,

  /** Style props */
  placeholderHeight: PropTypes.string,
};

export default FrameComponent2;
