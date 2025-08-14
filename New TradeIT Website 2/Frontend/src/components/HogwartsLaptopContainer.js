import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./HogwartsLaptopContainer.module.css";

const HogwartsLaptopContainer = ({
  className = "",
  hogwartsLaptopContainerAlignItems,
  frameBoxJustifyContent,
  frameBoxPadding,
  hogwartsEmptyWrapper,
}) => {
  const hogwartsLaptopContainerStyle = useMemo(() => {
    return {
      alignItems: hogwartsLaptopContainerAlignItems,
    };
  }, [hogwartsLaptopContainerAlignItems]);

  const frameBoxStyle = useMemo(() => {
    return {
      justifyContent: frameBoxJustifyContent,
      padding: frameBoxPadding,
    };
  }, [frameBoxJustifyContent, frameBoxPadding]);

  return (
    <Box
      className={[styles.hogwartsLaptopContainer, className].join(" ")}
      style={hogwartsLaptopContainerStyle}
    >
      <Box
        className={styles.hogwartsLaptopContainerInner}
        style={frameBoxStyle}
      >
        <Box className={styles.frameParent}>
          <Box className={styles.forexParent}>
            <Box className={styles.forex}>
              <Box className={styles.fundamentals}>Fundamentals</Box>
            </Box>
            <Typography
              className={styles.tradingInitiation}
              variant="inherit"
              component="b"
              sx={{
                fontSize: "var(--font-size-5xs)",
                lineHeight: "9.1px",
                letterSpacing: "0.02em",
                fontWeight: "700",
              }}
            >
              Trading Initiation.
            </Typography>
          </Box>
          <Box className={styles.hogwartsDescriptionWrapper}>
            <Box className={styles.graspEssentialStock}>
              Grasp essential stock and forex trading fundamentals, preparing
              for advanced studies.
            </Box>
          </Box>
          <Box className={styles.hogwartsEnrollmentWrapper}>
            <Typography
              className={styles.hogwartsEmptyEnrollment}
              variant="inherit"
              component="b"
              sx={{ lineHeight: "9.1px", fontWeight: "700" }}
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
        className={styles.hogwartsEmptyWrapper}
        loading="lazy"
        alt=""
        src={hogwartsEmptyWrapper}
      />
      <Box className={styles.hogwartsLaptopContainerChild} />
    </Box>
  );
};

HogwartsLaptopContainer.propTypes = {
  className: PropTypes.string,
  hogwartsEmptyWrapper: PropTypes.string,

  /** Style props */
  hogwartsLaptopContainerAlignItems: PropTypes.string,
  frameBoxJustifyContent: PropTypes.string,
  frameBoxPadding: PropTypes.string,
};

export default HogwartsLaptopContainer;
