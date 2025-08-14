// Truth.js
import React from "react";
import PropTypes from "prop-types";
import AutoVideo from "./AutoVideo";
import styles from "./Truth.module.css";

const Truth = ({ className = "" }) => (
  <div className={`${styles.truth3} ${className}`}>
    {/* — TEXT — */}
    <div className={styles.alumniContent}>
      <h1 className={styles.exclusiveAlumniNetwork}>
        Live Interactive Learning
      </h1>

      <div className={styles.learningPace}>
        <div className={styles.fastPacedShortTermEasilyContainer}>
          <div className={styles.fastPacedShortTermEasily}>
            Fast-paced. Hands-on. Built for confidence.
          </div>

          <ul className={styles.intensiveOnTheSurfacebutR}>
            <li>Learn in real-time from expert instructors.</li>
            <li>Ask questions on the spot and get direct answers that stick.</li>
            <li>
              Interactive sessions help you build confidence, not just
              knowledge.
            </li>
            <li>
              <b>Cohort-based sprints keep energy high and learning focused.</b>
            </li>
          </ul>
        </div>
      </div>
    </div>

    {/* — LAPTOP + VIDEO — */}
    <div className={styles.hogwartsContent}>
      <img
        className={styles.hogwartWavesIcon}
        src="/hogwart-waves-1.svg"
        alt=""
      />

      <div className={styles.laptop1}>
        <div className={styles.hogwartsLaptopContent}>
          {/* laptop frame */}
          <img
            className={styles.laptopFrame}
            src="/pngimgcom--laptop-png101816-1-2@2x.png"
            alt="Laptop frame"
          />

          {/* video sits inside the screen */}
          <div className={styles.laptopScreen}>
            <AutoVideo
              src="/THE LIVESTREAM RECORDING.mp4"
              className={styles.laptopVideo}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
);

Truth.propTypes = { className: PropTypes.string };
export default Truth;
