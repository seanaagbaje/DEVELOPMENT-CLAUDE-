// Truth1.js
import React from "react";
import PropTypes from "prop-types";
import AutoVideo from "./AutoVideo";
import styles from "./Truth1.module.css";

const Truth1 = ({ className = "" }) => (
  <div className={`${styles.truth2} ${className}`}>
    {/* — LAPTOP LEFT — */}
    <div className={styles.hogwartWavesParent}>
      <img
        className={styles.hogwartWavesIcon}
        src="/hogwart-waves1@2x.png"
        alt=""
      />

      <div className={styles.laptop}>
        <img
          className={styles.laptopFrame}
          src="/pngimgcom--laptop-png101816-1@2x.png"
          alt="Laptop frame"
        />

        <div className={styles.laptopScreen}>
          <AutoVideo
            src="/ASSESMENT BASED SYSTEM VIDEO.mp4"
            className={styles.laptopVideo}
          />
        </div>
      </div>
    </div>

    {/* — TEXT RIGHT — */}
    <div className={styles.alumniContent}>
      <h1 className={styles.exclusiveAlumniNetwork}>Assessment-Based System</h1>

      <div className={styles.learningPace}>
        <div className={styles.fastPacedShortTermEasilyContainer}>
          <div className={styles.fastPacedShortTermEasily}>
            Tested. Reinforced. Internalized.
          </div>

          <ul className={styles.intensiveOnTheSurfacebutR}>
            <li>
              Every concept is followed by a retention-based assessment.
            </li>
            <li>You don’t move on until the material becomes second nature.</li>
            <li>Designed to re-program how you think about the markets.</li>
            <li>Mastery is measured and proven, not assumed.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

Truth1.propTypes = { className: PropTypes.string };
export default Truth1;
