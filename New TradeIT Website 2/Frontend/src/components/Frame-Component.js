import { useMemo } from "react";
import PropTypes from "prop-types";
import styles from "./Frame-Component.module.css";

const Framecomponents = ({
  className = "",
  frameHeaderFlex,
  frameHeaderAlignSelf,
  frameHeaderTop,
  frameHeaderPosition,
  tradeITILogo1,
  frameNavMargin,
  studentLoginPadding,
}) => {
  const frameHeaderStyle = useMemo(() => {
    return {
      flex: frameHeaderFlex,
      alignSelf: frameHeaderAlignSelf,
      top: frameHeaderTop,
      position: frameHeaderPosition,
    };
  }, [
    frameHeaderFlex,
    frameHeaderAlignSelf,
    frameHeaderTop,
    frameHeaderPosition,
  ]);

  const frameNavStyle = useMemo(() => {
    return {
      margin: frameNavMargin,
    };
  }, [frameNavMargin]);

  const studentLoginStyle = useMemo(() => {
    return {
      padding: studentLoginPadding,
    };
  }, [studentLoginPadding]);

  return (
    <header
      className={[styles.tradeItIlogo1Parent, className].join(" ")}
      style={frameHeaderStyle}
    >
      <img
        className={styles.tradeItIlogo1}
        loading="lazy"
        alt=""
        src={tradeITILogo1}
      />
      <div className={styles.frameWrapper}>
        <div className={styles.frameParent}>
          <div className={styles.frameContainer}>
            <nav className={styles.homeParent} style={frameNavStyle}>
              <h3 className={styles.home}>Home</h3>
              <div className={styles.planWrapper}>
                <h3 className={styles.plan}>Plan</h3>
              </div>
              <div className={styles.acceleratedWrapper}>
                <h3 className={styles.plan}>Accelerated</h3>
              </div>
              <div className={styles.applicationsWrapper}>
                <h3 className={styles.applications}>Applications</h3>
              </div>
              <h3 className={styles.applications}>Careers</h3>
            </nav>
          </div>
          <div className={styles.studentLoginParent}>
            <div className={styles.studentLogin} style={studentLoginStyle}>
              <div className={styles.studentLogin1}>Student login</div>
            </div>
            <div className={styles.signUp}>
              <div className={styles.applyNow}>Apply now</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

Framecomponents.propTypes = {
  className: PropTypes.string,
  tradeITILogo1: PropTypes.string,

  /** Style props */
  frameHeaderFlex: PropTypes.string,
  frameHeaderAlignSelf: PropTypes.string,
  frameHeaderTop: PropTypes.string,
  frameHeaderPosition: PropTypes.string,
  frameNavMargin: PropTypes.string,
  studentLoginPadding: PropTypes.string,
};

export default Framecomponents;
