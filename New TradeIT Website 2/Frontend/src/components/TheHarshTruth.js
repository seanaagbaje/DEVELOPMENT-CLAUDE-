import { Typography, Box, useMediaQuery } from "@mui/material";
import PropTypes from "prop-types";
import styles from "./TheHarshTruth.module.css";

const TheHarshTruth = ({ className = "" }) => {
  // Add media query hooks for responsive rendering
  const isMobile = useMediaQuery('(max-width:480px)');
  const isTablet = useMediaQuery('(max-width:1024px)');
  
  return (
    <section className={[styles.theHarshTruth, className].join(" ")}>
      <Typography
        className={styles.theHarshTruth1}
        variant="inherit"
        component="h1"
        sx={{
          fontWeight: "500",
          fontSize: isMobile ? "var(--font-size-3xl)" : isTablet ? "var(--font-size-8xl)" : "var(--font-size-29xl)",
          lineHeight: isMobile ? "1.3" : isTablet ? "1.4" : "80px",
          letterSpacing: "0.01em",
        }}
      >
        The Harsh Truth
      </Typography>
      <Box className={styles.difference1}>
        <Box className={styles.differenceList}>
          <Typography
            className={styles.onlineVideoPlatforms}
            variant="inherit"
            component="b"
            sx={{ 
              lineHeight: isMobile ? "1.4" : isTablet ? "1.5" : "var(--font-size-14xl)", 
              fontWeight: "700",
              fontSize: isMobile ? "var(--font-size-sm)" : isTablet ? "var(--font-size-lg)" : "inherit",
              display: "block",
              marginBottom: isMobile ? "8px" : isTablet ? "15px" : "inherit"
            }}
          >{`Online Video Platforms? `}</Typography>
          <Box className={styles.aBlackHoleContainer}>
            <Typography
              className={styles.aBlackHole}
              variant="inherit"
              sx={{ 
                fontWeight: "800",
                fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                lineHeight: isMobile ? "1.4" : isTablet ? "1.6" : "inherit"
              }}
            >
              A black hole of conflicting information.
            </Typography>
            <ul className={styles.endlessVideosNoStructure}>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  Endless videos. No structure. No clear path, just surface-level
                  tips from strangers.
                </Typography>
              </li>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  You're left piecing together a plan, hoping something sticks.
                  Have a question? Scroll through the comments and hope for the
                  best.
                </Typography>
              </li>
              <li>
                <Typography
                  variant="inherit"
                  component="b"
                  sx={{ 
                    fontFamily: "var(--font-inter)", 
                    fontWeight: "700",
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  No milestones. No feedback. No accountability. Just
                  confusion and burnout.
                </Typography>
              </li>
            </ul>
          </Box>
        </Box>
      </Box>
      <Box className={styles.difference1}>
        <Box className={styles.differenceList}>
          <Typography
            className={styles.selfPacedOnlineCourses}
            variant="inherit"
            component="b"
            sx={{ 
              lineHeight: isMobile ? "1.4" : isTablet ? "1.5" : "var(--font-size-14xl)", 
              fontWeight: "700",
              fontSize: isMobile ? "var(--font-size-sm)" : isTablet ? "var(--font-size-lg)" : "inherit",
              display: "block",
              marginBottom: isMobile ? "8px" : isTablet ? "15px" : "inherit"
            }}
          >
            Self-Paced Online Courses?
          </Typography>
          <Box className={styles.only8OfContainer}>
            <ul className={styles.only8OfStudentsFinishThe}>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  Only 8% of students finish them. That's right 
                  <strong> 92% of people never complete what they started.</strong>
                </Typography>
              </li>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  Information overload: Quantity over quality tons of content, but
                  little guidance on what actually works.
                </Typography>
              </li>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  No support, no community, no way to ask real questions in
                  real-time.
                </Typography>
              </li>
              <li>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  You're alone, and when things get hard? Most quit.
                </Typography>
              </li>
            </ul>
          </Box>
        </Box>
      </Box>
      <Box className={styles.difference1}>
        <Box className={styles.differenceList}>
          <Typography
            className={styles.bootcamps}
            variant="inherit"
            component="b"
            sx={{ 
              lineHeight: isMobile ? "1.4" : isTablet ? "1.5" : "var(--font-size-14xl)", 
              fontWeight: "700",
              fontSize: isMobile ? "var(--font-size-sm)" : isTablet ? "var(--font-size-lg)" : "inherit",
              display: "block",
              marginBottom: isMobile ? "8px" : isTablet ? "15px" : "inherit"
            }}
          >
            Bootcamps?
          </Typography>
          <Box className={styles.theyreTooFastContainer}>
            <ul className={styles.theyreTooFastTooRushed}>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  They're too fast, too rushed, and too impersonal.
                </Typography>
              </li>
              <li className={styles.youreLeftPiecingTogetherA}>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  You're thrown into an overwhelming firehose of information,
                  forced to cram months of material in just a few days.
                </Typography>
              </li>
              <li>
                <Typography 
                  variant="inherit" 
                  component="span"
                  sx={{
                    fontSize: isMobile ? "var(--font-size-xs)" : isTablet ? "var(--font-size-sm)" : "inherit",
                    lineHeight: isMobile ? "1.3" : isTablet ? "1.6" : "inherit"
                  }}
                >
                  No room for personal questions, instructors rush through lessons
                  with no time for individual guidance.
                </Typography>
              </li>
            </ul>
          </Box>
        </Box>
      </Box>
    </section>
  );
};

TheHarshTruth.propTypes = {
  className: PropTypes.string,
};

export default TheHarshTruth;