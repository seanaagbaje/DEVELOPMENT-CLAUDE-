import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./FrameComponent3.module.css";

const FrameComponent3 = ({
  className = "",
  frameBoxPadding,
  emptyForexEnrollmentHeight,
  frame10,
  frameIconTransform,
}) => {
  const frameBox1Style = useMemo(() => {
    return {
      padding: frameBoxPadding,
    };
  }, [frameBoxPadding]);

  const emptyForexEnrollmentStyle = useMemo(() => {
    return {
      height: emptyForexEnrollmentHeight,
    };
  }, [emptyForexEnrollmentHeight]);

  const frameIconStyle = useMemo(() => {
    return {
      transform: frameIconTransform,
    };
  }, [frameIconTransform]);

  return (
    <Box
      className={[styles.forexChartsItemsParent, className].join(" ")}
      style={frameBox1Style}
    >
      <Box className={styles.forexChartsItems}>
        <Box className={styles.forexChartsItem}>
          <Box className={styles.forexChartsDetails}>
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
          </Box>
          <Box className={styles.chartsDescription}>
            <Box className={styles.learnToRead}>
              Learn to read candlestick patterns and indicators, predicting
              market moves with increased precision.
            </Box>
          </Box>
          <Box className={styles.forexEnrollment}>
            <Typography
              className={styles.emptyForexEnrollment}
              variant="inherit"
              component="b"
              sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
              style={emptyForexEnrollmentStyle}
            >
              21.62%
            </Typography>
            <Box className={styles.ofStudentsAre}>
              Of students are enrolled in this course.
            </Box>
          </Box>
        </Box>
      </Box>
      <img
        className={styles.frameChild}
        alt=""
        src={frame10}
        style={frameIconStyle}
      />
      <Box className={styles.frameItem} />
    </Box>
  );
};

FrameComponent3.propTypes = {
  className: PropTypes.string,
  frame10: PropTypes.string,

  /** Style props */
  frameBoxPadding: PropTypes.string,
  emptyForexEnrollmentHeight: PropTypes.string,
  frameIconTransform: PropTypes.string,
};

export default FrameComponent3;
