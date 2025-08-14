import { useMemo } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./CourseList.module.css";

const CourseList = ({ className = "", emptyStudentsHeight, chartTypes }) => {
  const emptyStudentsStyle = useMemo(() => {
    return {
      height: emptyStudentsHeight,
    };
  }, [emptyStudentsHeight]);

  return (
    <Box className={[styles.courseList, className].join(" ")}>
      <Box className={styles.courseItems}>
        <Box className={styles.courseElement}>
          <Box className={styles.courseContent}>
            <Box className={styles.forex}>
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
          </Box>
          <Box className={styles.courseOverview}>
            <Box className={styles.graspEssentialStock}>
              Grasp essential stock and forex trading fundamentals, preparing
              for advanced studies.
            </Box>
          </Box>
          <Box className={styles.studentsInfo}>
            <Typography
              className={styles.emptyStudents}
              variant="inherit"
              component="b"
              sx={{ lineHeight: "var(--font-size-sm-7)", fontWeight: "700" }}
              style={emptyStudentsStyle}
            >
              36.04%
            </Typography>
            <Box className={styles.ofStudentsAre}>
              Of students are enrolled in this course.
            </Box>
          </Box>
        </Box>
      </Box>
      <img className={styles.chartTypesIcon} alt="" src={chartTypes} />
      <Box className={styles.courseListChild} />
    </Box>
  );
};

CourseList.propTypes = {
  className: PropTypes.string,
  chartTypes: PropTypes.string,

  /** Style props */
  emptyStudentsHeight: PropTypes.string,
};

export default CourseList;
