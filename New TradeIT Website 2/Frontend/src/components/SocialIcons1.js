import PropTypes from "prop-types";
import styles from "./SocialIcons1.module.css";

const SocialIcons1 = ({
  className = "",
  color = "Negative",
  platform = "Messenger",
  c,
  d,
}) => {
  return (
    <div
      className={[styles.facebook, className].join(" ")}
      data-color={color}
      data-platform={platform}
    >
      <img className={styles.cIcon} alt="" src={c} />
      <img className={styles.dIcon} loading="lazy" alt="" src={d} />
    </div>
  );
};

SocialIcons1.propTypes = {
  className: PropTypes.string,
  c: PropTypes.string,
  d: PropTypes.string,

  /** Variant props */
  color: PropTypes.number,
  platform: PropTypes.number,
};

export default SocialIcons1;
