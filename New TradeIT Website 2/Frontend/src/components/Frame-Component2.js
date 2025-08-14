
import PropTypes from "prop-types";
import styles from "./Frame-Component2.module.css";


const Framecomponents2 = ({ className = "" }) => {
  return (
    <div className={[styles.heroPageWrapper, className].join(" ")}>
      <div className={styles.heroPage}>
         <div className={styles.heroPageInner}>
          
        </div>

        <div className={styles.round360Texts}>
          <div className={styles.round360Texts1}>
            <img className={styles.selectYourTradingExperience} alt="" />
            <img className={styles.selectYourTradingExperience1} alt="" />
          </div>
        </div>
        <img className={styles.selectionScrollDots} alt="" />
        <h2 className={styles.openRoles}>Open Roles</h2>

        {/* New Large Centered Image */}
        <div className={styles.largeImageWrapper}>
          <img
            className={styles.largeImage}
            src="/Team.JPG"
            alt="Team or banner"
          />
        </div>

        {/* Full-width About Us Section */}
        <section className={styles.aboutUsFullWidth}>
          <h1 className={styles.aboutUsTitle}>About Us</h1>
          <div className={styles.aboutUsText}>
            <p>
              At TradeIT, our mission is to redefine trading education through{" "}
              <strong>structure, mentorship, and academic rigor</strong>. We
              exist to demystify the world of trading and equip disciplined
              individuals with the tools, mindset, and strategic thinking
              required to navigate markets with precision and lead with purpose.
            </p>
          </div>
        </section>

        

        <div className={styles.ourMissionParent}>
          <div className={styles.ourMission}>Our Mission</div>
          <div className={styles.tradeitIsTheContainer}>
            <span>{`TradeIT is the first elite trading education platform built like a real university. `}</span>
            <span>
              Structured. Strategic. Complete with real academic mentorship.
            </span>
          </div>
        </div>

        <div className={styles.ourVisionParent}>
          <div className={styles.ourMission}>Our Vision</div>
          <div className={styles.tradeitIsTheContainer}>
            <span>{`TradeIT is the first elite trading education platform built like a real university. `}</span>
            <span>
              Structured. Strategic. Complete with real academic mentorship.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

Framecomponents2.propTypes = {
  className: PropTypes.string,
};

export default Framecomponents2;
