import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./FrameComponent4.module.css";

const FrameComponent4 = ({
  className = "",
  frameBoxPadding,
  frame10,
  forexPadding,
  initiationPadding,
  fundamentalsPlaceholderPadding,
  typographyHeight,
}) => {
  const frameBox2Style = useMemo(() => {
    return {
      padding: frameBoxPadding,
    };
  }, [frameBoxPadding]);

  const forex1Style = useMemo(() => {
    return {
      padding: forexPadding,
    };
  }, [forexPadding]);

  const initiationStyle = useMemo(() => {
    return {
      padding: initiationPadding,
    };
  }, [initiationPadding]);

  const fundamentalsPlaceholderStyle = useMemo(() => {
    return {
      padding: fundamentalsPlaceholderPadding,
    };
  }, [fundamentalsPlaceholderPadding]);

  const typographyStyle = useMemo(() => {
    return {
      height: typographyHeight,
    };
  }, [typographyHeight]);

  return (
    <Box
      className={[styles.frameParent, className].join(" ")}
      style={frameBox2Style}
    >
      <img className={styles.frameChild} alt="" src={frame10} />
      <Box className={styles.fundamentalsContentWrapper}>
        <Box className={styles.fundamentalsContent}>
          <Box className={styles.fundamentalsType}>
            <Box className={styles.forexFundamentals}>
              <Box className={styles.forex} style={forex1Style}>
                <Box className={styles.fundamentals}>Fundamentals</Box>
              </Box>
            </Box>
            <Box className={styles.initiation} style={initiationStyle}>
              <Typography
                className={styles.tradingInitiation}
                variant="inherit"
                component="b"
                sx={{
                  lineHeight: "var(--font-size-sm-7)",
                  letterSpacing: "0.02em",
                  fontWeight: "700",
                }}
              >
                Trading Initiation.
              </Typography>
            </Box>
            <Box className={styles.graspEssentialStock}>
              Grasp essential stock and forex trading fundamentals, preparing
              for advanced studies.
            </Box>
          </Box>
          <Box className={styles.fundamentalsEnrollment}>
            <Box
              className={styles.fundamentalsPlaceholder}
              style={fundamentalsPlaceholderStyle}
            >
              <Typography
                className={styles.b}
                variant="inherit"
                component="b"
                sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
                style={typographyStyle}
              >
                36.04%
              </Typography>
            </Box>
            <Box className={styles.ofStudentsAre}>
              Of students are enrolled in this course.
            </Box>
          </Box>
        </Box>
      </Box>
      <Box className={styles.frameItem} />
    </Box>
  );
};

FrameComponent4.propTypes = {
  className: PropTypes.string,
  frame10: PropTypes.string,

  /** Style props */
  frameBoxPadding: PropTypes.string,
  forexPadding: PropTypes.string,
  initiationPadding: PropTypes.string,
  fundamentalsPlaceholderPadding: PropTypes.string,
  typographyHeight: PropTypes.string,
};

export default FrameComponent4;
