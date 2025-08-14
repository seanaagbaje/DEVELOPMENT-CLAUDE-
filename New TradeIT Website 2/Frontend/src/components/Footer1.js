import FrameComponent1 from "./Frame-Component1";
import SocialIcons1 from "./SocialIcons1";
import SocialIcons from "./SocialIcons";
import PropTypes from "prop-types";
import styles from "./Footer1.module.css";

const Footer1 = ({ className = "" }) => {
  return (
    <footer className={[styles.footer, className].join(" ")}>
      <FrameComponent1
        frameDivHeight="68.7px"
        frameDivPadding="0px 0px 0px"
        tradeITILogo2="/trade-it-ilogo-2@2x.png"
        frameDivPadding1="1.8px 0px 0px"
      />
      <img className={styles.appStoreIcon} alt="" src="/app-store@2x.png" />
      <img className={styles.appStoreIcon} alt="" src="/app-store@2x.png" />
      <div className={styles.tradeitAccelerated}>TradeIT Accelerated</div>
      <div className={styles.tradeitAccelerated}>TradeIT Concierge</div>
      <div className={styles.frameParent}>
        <div className={styles.offeringsParent}>
          <h3 className={styles.offerings}>Offerings</h3>
          <div className={styles.freeTradingPlanParent}>
            <div className={styles.freeTradingPlan}>Free Trading Plan</div>
            <div className={styles.tradeitAccelerated1}>
              TradeIT Accelerated
            </div>
          </div>
        </div>
        <div className={styles.companyParent}>
          <h3 className={styles.company}>Company</h3>
          <div className={styles.frameWrapper}>
            <div className={styles.missionStatementParent}>
              <div className={styles.freeTradingPlan}>Mission Statement</div>
              <div className={styles.termsCondition}>{`Terms & Condition`}</div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.privacyPolicy}>{`Terms & Condition`}</div>
      <div className={styles.privacyPolicy}>Privacy Policy</div>
      <div className={styles.socialIcons}>
        <img
          className={styles.socialItemsIcon}
          loading="lazy"
          alt=""
          src="/frame-231.svg"
        />
        <img
          className={styles.instagramIcon}
          loading="lazy"
          alt=""
          src="/instagram1.svg"
        />
        <SocialIcons1 color="Original" platform="Facebook" c="/c1.svg" />
        <SocialIcons
          color="Original"
          platform="LinkedIn"
          vector="/vector1.svg"
        />
      </div>
      <b className={styles.community}>Community</b>
      <div className={styles.twitterInstagramFacebookContainer}>
        <p className={styles.twitter}>Twitter</p>
        <p className={styles.twitter}>Instagram</p>
        <p className={styles.twitter}>Facebook LinkedIn</p>
      </div>
    </footer>
  );
};

Footer1.propTypes = {
  className: PropTypes.string,
};

export default Footer1;
