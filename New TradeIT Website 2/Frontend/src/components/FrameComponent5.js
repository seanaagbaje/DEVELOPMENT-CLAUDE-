import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./FrameComponent5.module.css";

const FrameComponent5 = ({
  className = "",
  frameBoxPadding,
  frame10,
  frameIconTransform,
  chartsItemAlignItems,
  chartsItemPadding,
  chartsDetailsMarginLeft,
  chartsDetailsWidth,
  chartsDetailsPadding,
  chartsTitleWidth,
  chartsTitlePadding,
  forexPadding,
  divinationTitleWidth,
  divinationTitlePadding,
}) => {
  const frameBox3Style = useMemo(() => {
    return {
      padding: frameBoxPadding,
    };
  }, [frameBoxPadding]);

  const frameIcon1Style = useMemo(() => {
    return {
      transform: frameIconTransform,
    };
  }, [frameIconTransform]);

  const chartsItemStyle = useMemo(() => {
    return {
      alignItems: chartsItemAlignItems,
      padding: chartsItemPadding,
    };
  }, [chartsItemAlignItems, chartsItemPadding]);

  const chartsDetailsStyle = useMemo(() => {
    return {
      marginLeft: chartsDetailsMarginLeft,
      width: chartsDetailsWidth,
      padding: chartsDetailsPadding,
    };
  }, [chartsDetailsMarginLeft, chartsDetailsWidth, chartsDetailsPadding]);

  const chartsTitleStyle = useMemo(() => {
    return {
      width: chartsTitleWidth,
      padding: chartsTitlePadding,
    };
  }, [chartsTitleWidth, chartsTitlePadding]);

  const forex2Style = useMemo(() => {
    return {
      padding: forexPadding,
    };
  }, [forexPadding]);

  const divinationTitleStyle = useMemo(() => {
    return {
      width: divinationTitleWidth,
      padding: divinationTitlePadding,
    };
  }, [divinationTitleWidth, divinationTitlePadding]);

  return (
    <Box
      className={[styles.frameParent, className].join(" ")}
      style={frameBox3Style}
    >
      <img
        className={styles.frameChild}
        alt=""
        src={frame10}
        style={frameIcon1Style}
      />
      <Box className={styles.chartsItemWrapper}>
        <Box className={styles.chartsItem} style={chartsItemStyle}>
          <Box className={styles.chartsDetails} style={chartsDetailsStyle}>
            <Box className={styles.chartsTitle} style={chartsTitleStyle}>
              <Box className={styles.forex} style={forex2Style}>
                <Box className={styles.charts}>Charts</Box>
              </Box>
            </Box>
            <Box
              className={styles.divinationTitle}
              style={divinationTitleStyle}
            >
              <Typography
                className={styles.chartDivination}
                variant="inherit"
                component="b"
                sx={{
                  lineHeight: "var(--font-size-sm-7)",
                  letterSpacing: "0.02em",
                  fontWeight: "700",
                }}
              >
                Chart Divination:
              </Typography>
            </Box>
            <Box className={styles.learnToRead}>
              Learn to read candlestick patterns and indicators, predicting
              market moves with increased precision.
            </Box>
          </Box>
          <Box className={styles.chartsStudents}>
            <Box className={styles.chartsCount}>
              <Typography
                className={styles.emptyChartsCount}
                variant="inherit"
                component="b"
                sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
              >
                21.62%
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

FrameComponent5.propTypes = {
  className: PropTypes.string,
  frame10: PropTypes.string,

  /** Style props */
  frameBoxPadding: PropTypes.string,
  frameIconTransform: PropTypes.string,
  chartsItemAlignItems: PropTypes.string,
  chartsItemPadding: PropTypes.string,
  chartsDetailsMarginLeft: PropTypes.string,
  chartsDetailsWidth: PropTypes.string,
  chartsDetailsPadding: PropTypes.string,
  chartsTitleWidth: PropTypes.string,
  chartsTitlePadding: PropTypes.string,
  forexPadding: PropTypes.string,
  divinationTitleWidth: PropTypes.string,
  divinationTitlePadding: PropTypes.string,
};

export default FrameComponent5;
