import { useCallback } from "react";
import { Box, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import styles from "./FrameComponent9.module.css";

const FrameComponent9 = ({ className = "" }) => {
  const navigate = useNavigate();

  const onFrameContainerClick = useCallback(() => {
    // Please sync "Plan Page" to the project
  }, []);

  const onFrameContainerClick1 = useCallback(() => {
    navigate("/plan-page2");
  }, [navigate]);

  return (
    <section className={[styles.frameWrapper, className].join(" ")}>
      <Box className={styles.frameParent}>
        <Box className={styles.frameContainer}>
          <Box className={styles.whatIsYourFathersNameParent}>
            <Box className={styles.whatIsYour}>What is your fathers’ name?</Box>
            <Box className={styles.fillHere}>
              <Box className={styles.yourAnswerHere}>Your answer here</Box>
            </Box>
          </Box>
        </Box>
        <Box className={styles.frameGroup}>
          <Box className={styles.frameDiv} onClick={onFrameContainerClick}>
            <Button
              className={styles.frameChild}
              disableElevation
              variant="contained"
              sx={{
                textTransform: "none",
                color: "#fff",
                fontSize: "16",
                background: "rgba(77, 78, 133, 0.1)",
                border: "#2e3050 solid 1px",
                borderRadius: "5px",
                "&:hover": { background: "rgba(77, 78, 133, 0.1)" },
                height: 62,
              }}
            >
              Prev
            </Button>
          </Box>
          <Box
            className={styles.frameWrapper1}
            onClick={onFrameContainerClick1}
          >
            <Button
              className={styles.frameChild}
              disableElevation
              variant="contained"
              sx={{
                textTransform: "none",
                color: "#fff",
                fontSize: "16",
                background: "#585def",
                borderRadius: "5px",
                "&:hover": { background: "#585def" },
                height: 62,
              }}
            >
              Next
            </Button>
          </Box>
        </Box>
      </Box>
    </section>
  );
};

FrameComponent9.propTypes = {
  className: PropTypes.string,
};

export default FrameComponent9;
