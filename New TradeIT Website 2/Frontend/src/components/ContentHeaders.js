import { useMemo } from "react";
import PropTypes from "prop-types";
import styles from "./ContentHeaders.module.css";

const ContentHeaders = ({
  className = "",
  jobSummary,
  jobSummaryWidth,
  req1,
}) => {
  const jobSummaryStyle = useMemo(() => {
    return {
      width: jobSummaryWidth,
    };
  }, [jobSummaryWidth]);

  return (
    <section className={[styles.contentHeaders, className].join(" ")}>
      <h2 className={styles.jobSummary} style={jobSummaryStyle}>
        {jobSummary}
      </h2>
      <div className={styles.req1Wrapper}>
        <img className={styles.req1Icon} loading="lazy" alt="" src={req1} />
      </div>
    </section>
  );
};

ContentHeaders.propTypes = {
  className: PropTypes.string,
  jobSummary: PropTypes.string,
  req1: PropTypes.string,

  /** Style props */
  jobSummaryWidth: PropTypes.string,
};

export default ContentHeaders;
