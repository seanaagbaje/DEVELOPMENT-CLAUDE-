import { useMemo } from "react";
import PropTypes from "prop-types";
import styles from "./Frame-Component1.module.css";

const Framecomponents1 = ({
  className = "",
  frameDivHeight,
  frameDivPadding,
  tradeITILogo2,
  frameDivPadding1,
}) => {
  const frameDivStyle = useMemo(() => {
    return {
      height: frameDivHeight,
      padding: frameDivPadding,
    };
  }, [frameDivHeight, frameDivPadding]);

  const frameDiv1Style = useMemo(() => {
    return {
      padding: frameDivPadding1,
    };
  }, [frameDivPadding1]);

  return (
    <div
      className={[styles.frameParent, className].join(" ")}
      style={frameDivStyle}
    >
      <div className={styles.tradeItIlogo2Parent}>
        <img
          className={styles.tradeItIlogo2}
          loading="lazy"
          alt=""
          src={tradeITILogo2}
        />
        <h3 className={styles.wwwtradeitsolutionscom}>
          www.tradeitsolutions.com
        </h3>
      </div>
      <div className={styles.frameGroup}>
        <div className={styles.copyrightWrapper} style={frameDiv1Style}>
          <img
            className={styles.copyrightIcon}
            loading="lazy"
            alt=""
            src="/copyright@2x.png"
          />
        </div>
        <h3 className={styles.tradeitSolutionsLlc}>
          2025 TradeIT Solutions, LLC
        </h3>
      </div>
    </div>
  );
};

Framecomponents1.propTypes = {
  className: PropTypes.string,
  tradeITILogo2: PropTypes.string,

  /** Style props */
  frameDivHeight: PropTypes.string,
  frameDivPadding: PropTypes.string,
  frameDivPadding1: PropTypes.string,
};

export default Framecomponents1;
