// Truth2.js
import React from "react";
import PropTypes from "prop-types";
import AutoVideo from "./AutoVideo";
import styles from "./Truth2.module.css";

const Truth2 = ({ className = "" }) => (
  <div className={`${styles.truth3} ${className}`}>
    {/* — TEXT LEFT — */}
    <div className={styles.alumniContent}>
      <h1 className={styles.exclusiveAlumniNetwork}>Exclusive Alumni Network</h1>

      <div className={styles.learningPace}>
        <div className={styles.fastPacedShortTermEasilyContainer}>
          <div className={styles.fastPacedShortTermEasily}>
            Tight-knit. Accountable. Long-term.
          </div>

          <ul className={styles.intensiveOnTheSurfacebutR}>
            <li>Join a curated group of students.</li>
            <li>Stay connected to peers who push you to level up.</li>
            <li>Share opportunities, strategies, and progress together.</li>
            <li>
              <b>Gain access to a supportive trading community.</b>
            </li>
          </ul>
        </div>
      </div>
    </div>

    {/* — LAPTOP RIGHT — */}
    <div className={styles.hogwartsContent}>
      <img
        className={styles.hogwartWavesIcon}
        src="/hogwart-waves-1.svg"
        alt=""
      />

      <div className={styles.laptop1}>
        <img
          className={styles.laptopFrame}
          src="/pngimgcom--laptop-png101816-1-2@2x.png"
          alt="Laptop frame"
        />

        <div className={styles.laptopScreen}>
          <AutoVideo
            src="/EXCLUSIVE ALUMNI NETWORK VIDEO.mp4"
            className={styles.laptopVideo}
          />
        </div>
      </div>
    </div>
  </div>
);

Truth2.propTypes = { className: PropTypes.string };
export default Truth2;
