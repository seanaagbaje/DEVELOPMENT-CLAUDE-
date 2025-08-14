import PropTypes from "prop-types";
import styles from "./SocialIcons.module.css";

const SocialIcons = ({
  className = "",
  color = "Negative",
  platform = "Messenger",
  vector,
}) => {
  return (
    <div
      className={[styles.linkedin, className].join(" ")}
      data-color={color}
      data-platform={platform}
    >
      <img className={styles.vectorIcon} loading="lazy" alt="" src={vector} />
    </div>
  );
};

SocialIcons.propTypes = {
  className: PropTypes.string,
  vector: PropTypes.string,

  /** Variant props */
  color: PropTypes.number,
  platform: PropTypes.number,
};

export default SocialIcons;
