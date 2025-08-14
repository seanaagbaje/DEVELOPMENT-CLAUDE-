import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./ChartDetails.module.css";

const ChartDetails = ({
  className = "",
  chartDetailsPadding,
  chartNamesWidth,
  chartNamesPadding,
  forexPadding,
  chartEnrollmentWidth,
  chartEnrollmentPadding,
  chartPlaceholderHeight,
  fundamentalsDetails,
}) => {
  const chartDetailsStyle = useMemo(() => {
    return {
      padding: chartDetailsPadding,
    };
  }, [chartDetailsPadding]);

  const chartNamesStyle = useMemo(() => {
    return {
      width: chartNamesWidth,
      padding: chartNamesPadding,
    };
  }, [chartNamesWidth, chartNamesPadding]);

  const forexStyle = useMemo(() => {
    return {
      padding: forexPadding,
    };
  }, [forexPadding]);

  const chartEnrollmentStyle = useMemo(() => {
    return {
      width: chartEnrollmentWidth,
      padding: chartEnrollmentPadding,
    };
  }, [chartEnrollmentWidth, chartEnrollmentPadding]);

  const chartPlaceholderStyle = useMemo(() => {
    return {
      height: chartPlaceholderHeight,
    };
  }, [chartPlaceholderHeight]);

  return (
    <Box
      className={[styles.chartDetails, className].join(" ")}
      style={chartDetailsStyle}
    >
      <Box className={styles.chartInfo}>
        <Box className={styles.chartTypes}>
          <Box className={styles.chartNames} style={chartNamesStyle}>
            <Box className={styles.forex} style={forexStyle}>
              <Box className={styles.fundamentals}>Fundamentals</Box>
            </Box>
            <Typography
              className={styles.tradingInitiation}
              variant="inherit"
              component="b"
              sx={{
                fontSize: "var(--font-size-xs)",
                lineHeight: "var(--font-size-sm-7)",
                letterSpacing: "0.02em",
                fontWeight: "700",
              }}
            >
              Trading Initiation.
            </Typography>
            <Box className={styles.graspEssentialStock}>
              Grasp essential stock and forex trading fundamentals, preparing
              for advanced studies.
            </Box>
          </Box>
          <Box className={styles.chartEnrollment} style={chartEnrollmentStyle}>
            <Typography
              className={styles.chartPlaceholder}
              variant="inherit"
              component="b"
              sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
              style={chartPlaceholderStyle}
            >
              36.04%
            </Typography>
            <Box className={styles.ofStudentsAre}>
              Of students are enrolled in this course.
            </Box>
          </Box>
        </Box>
      </Box>
      <img
        className={styles.fundamentalsDetailsIcon}
        alt=""
        src={fundamentalsDetails}
      />
      <Box className={styles.chartDetailsChild} />
    </Box>
  );
};

ChartDetails.propTypes = {
  className: PropTypes.string,
  fundamentalsDetails: PropTypes.string,

  /** Style props */
  chartDetailsPadding: PropTypes.string,
  chartNamesWidth: PropTypes.string,
  chartNamesPadding: PropTypes.string,
  forexPadding: PropTypes.string,
  chartEnrollmentWidth: PropTypes.string,
  chartEnrollmentPadding: PropTypes.string,
  chartPlaceholderHeight: PropTypes.string,
};

export default ChartDetails;
