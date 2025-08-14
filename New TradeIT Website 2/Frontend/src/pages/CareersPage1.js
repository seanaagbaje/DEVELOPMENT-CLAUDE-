import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback, useRef } from "react";
// import Header from "../components/Header";
import ContentHeaders from "../components/ContentHeaders";
// import Footer from "../components/Footer"; // Removed Footer import
import { getJobById } from "../Data/jobsData";
import styles from "./CareersPage1.module.css";
import "./LogoPreloader.css";

const LogoPreloader = () => (
  <div style={{
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'var(--color-gray-100)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999
  }}>
    <div className="logo-flash-container">
      <img
        className="logo-flash"
        src="/trade-it-ilogo-1@2x.png"
        alt="Loading TradeIT Logo"
      />
    </div>
  </div>
);

const CareersPage1 = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const frameWrapperRef = useRef(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const loadJobData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Add minimum loading time to ensure preloader is visible
        const startTime = Date.now();
        const minLoadTime = 1500; // 1.5 seconds to match animation duration

        if (!jobId) {
          setError("No job ID provided");
          setTimeout(() => {
            navigate("/careers", { replace: true });
          }, minLoadTime);
          return;
        }

        const jobData = getJobById(jobId);
        
        if (jobData) {
          setJob(jobData);
          document.title = `${jobData.title} - TradeIT Solutions`;
        } else {
          setError("Job not found");
        }

        // Ensure minimum loading time
        const elapsedTime = Date.now() - startTime;
        const remainingTime = Math.max(0, minLoadTime - elapsedTime);
        
        setTimeout(() => {
          setLoading(false);
          
          // If job not found, redirect after showing error
          if (!jobData) {
            setTimeout(() => {
              navigate("/careers", { replace: true });
            }, 2000);
          }
        }, remainingTime);

      } catch (err) {
        console.error("Error loading job data:", err);
        setError("Failed to load job data");
        
        // Still respect minimum loading time even on error
        setTimeout(() => {
          setLoading(false);
        }, 1500);
      }
    };

    loadJobData();
  }, [jobId, navigate]);

  // Scroll handler for hiding/showing frameWrapper with pure JavaScript
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollThreshold = 100;
      const frameWrapper = frameWrapperRef.current;
      
      if (!frameWrapper) return;
      
      // Hide header when scrolling down past threshold
      if (currentScrollY > scrollThreshold && currentScrollY > lastScrollY.current) {
        if (!isHeaderHidden) {
          setIsHeaderHidden(true);
          // Smooth hide animation
          frameWrapper.style.transform = 'translateY(-100%)';
          frameWrapper.style.opacity = '0';
          frameWrapper.style.pointerEvents = 'none';
        }
      } 
      // Show header when scrolling up or at top
      else if (currentScrollY < lastScrollY.current || currentScrollY <= scrollThreshold) {
        if (isHeaderHidden) {
          setIsHeaderHidden(false);
          // Smooth show animation
          frameWrapper.style.transform = 'translateY(0)';
          frameWrapper.style.opacity = '1';
          frameWrapper.style.pointerEvents = 'auto';
        }
      }
      
      lastScrollY.current = currentScrollY;
    };

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isHeaderHidden]);

  // Set initial CSS transition on mount
  useEffect(() => {
    const frameWrapper = frameWrapperRef.current;
    if (frameWrapper) {
      frameWrapper.style.transition = 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease';
    }
  }, [loading]);

  const handleBackClick = useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      navigate("/careers", { replace: true });
    } catch (error) {
      console.error("Navigation error:", error);
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "/careers";
      }
    }
  }, [navigate]);

  const handleBackKeyDown = useCallback((event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleBackClick(event);
    }
  }, [handleBackClick]);

  const handleApplyClick = useCallback(() => {
    if (job?.typeformUrl) {
      window.open(job.typeformUrl, "_blank");
    } else {
      alert("Application form is not available for this role yet.");
    }
  }, [job]);

  if (loading) {
    return <LogoPreloader />;
  }

  if (error) {
    return (
      <div className={styles.careersPage}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          color: 'white',
          fontSize: 'clamp(16px, 4vw, 20px)',
          backgroundColor: 'var(--color-gray-100)',
          textAlign: 'center',
          padding: '20px',
          gap: '20px'
        }}>
          <div>{error}</div>
          {error === "Job not found" && (
            <div style={{ fontSize: '14px', color: '#ccc' }}>
              Redirecting to careers page...
            </div>
          )}
          <button
            onClick={handleBackClick}
            style={{
              backgroundColor: 'var(--color-mediumslateblue-100)',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              minHeight: '44px'
            }}
          >
            Back to Careers
          </button>
        </div>
      </div>
    );
  }

  if (!job) return null;

  // Main content
  return (
    <div className={styles.careersPage}>
      <main className={styles.homePage}>
        {/* Hidden sections - keeping original structure */}
        <div className={styles.round360Texts}>
          <div className={styles.round360Texts1}>
            <img className={styles.selectYourTradingExperience} alt="" />
            <img className={styles.selectYourTradingExperience1} alt="" />
          </div>
        </div>
        <img className={styles.selectionScrollDots} alt="" />
        <div className={styles.aboutUs}>
          <div className={styles.aboutUs1}>About Us</div>
        </div>
        {/* <Header /> */}
        <div className={styles.ourMissionParent}>
          <div className={styles.ourMission}>Our Mission</div>
          <div className={styles.tradeitIsTheContainer}>
            <span>{`TradeIT is the first elite trading education platform built like a real university. `}</span>
            <span>
              Structured. Strategic. Complete with real academic mentorship.
            </span>
          </div>
        </div>
        <div className={styles.ourMissionParent}>
          <div className={styles.ourMission}>Our Vision</div>
          <div className={styles.tradeitIsTheContainer}>
            <span>{`TradeIT is the first elite trading education platform built like a real university. `}</span>
            <span>
              Structured. Strategic. Complete with real academic mentorship.
            </span>
          </div>
        </div>
        <div className={styles.homePageChild} />
        
        <main className={styles.homePageInner}>
          <div className={styles.frameParent}>
            {/* Header with back button and title - now with scroll hide functionality */}
            <section 
              ref={frameWrapperRef}
              className={styles.frameWrapper}
            >
              <div className={styles.frameGroup}>
                <div className={styles.frameContainer}>
                  <div className={styles.frameDiv}>
                    <div 
                      className={styles.backWrapper}
                      onClick={handleBackClick}
                      onKeyDown={handleBackKeyDown}
                      role="button"
                      tabIndex={0}
                      aria-label="Go back to careers page"
                      style={{ 
                        cursor: 'pointer',
                        minHeight: '44px',
                        minWidth: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                      }}
                    >
                      <img
                        className={styles.backIcon}
                        loading="lazy"
                        alt="Back"
                        src="/back.svg"
                        style={{ pointerEvents: 'none' }}
                      />
                    </div>
                    <h2 className={styles.openRoles}>Open Roles</h2>
                  </div>
                </div>
                <div className={styles.frameParent1}>
                  <div className={styles.ellipseParent}>
                    <div className={styles.frameChild} />
                    <h1 className={styles.productDesigner}>{job.title}</h1>
                  </div>
                  <div className={styles.dateContainer}>
                    <div className={styles.date}>
                      <div className={styles.dateChild} />
                      <div className={styles.dateInner}>
                        <div className={styles.frameParent2}>
                          <div className={styles.datePostedWrapper}>
                            <div className={styles.datePosted}>Date Posted</div>
                          </div>
                          <h2 className={styles.april2025}>{job.datePosted}</h2>
                        </div>
                      </div>
                    </div>
                    <div className={styles.date1}>
                      <div className={styles.dateChild} />
                      <div className={styles.dateInner1}>
                        <div className={styles.frameParent3}>
                          <div className={styles.datePostedWrapper}>
                            <div className={styles.datePosted}>Team</div>
                          </div>
                          <h2 className={styles.design}>{job.team}</h2>
                        </div>
                      </div>
                    </div>
                    <div className={styles.date1}>
                      <div className={styles.dateChild} />
                      <div className={styles.dateInner1}>
                        <div className={styles.frameParent3}>
                          <div className={styles.datePostedWrapper}>
                            <div className={styles.datePosted}>Location</div>
                          </div>
                          <h2 className={styles.design}>{job.location}</h2>
                        </div>
                      </div>
                    </div>
                    <div className={styles.date3}>
                      <div className={styles.dateChild} />
                      <div className={styles.dateInner1}>
                        <div className={styles.frameParent3}>
                          <div className={styles.datePostedWrapper}>
                            <div className={styles.datePosted}>Type</div>
                          </div>
                          <h2 className={styles.design}>{job.type}</h2>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Job Image - Moved and Resized */}
            <div className={styles.jobImageSection}>
              <img
                className={styles.jobImage}
                alt={`${job.title} role illustration`}
                src={job.image}
              />
            </div>

            {/* Job Summary and Role sections */}
            <div className={styles.jobDetailsWrapper}>
              <div className={styles.jobDetails}>
                <div className={styles.jobSummarySection}>
                  <h2 className={styles.sectionTitle}>Job Summary</h2>
                  <div className={styles.sectionContent}>
                    <p className={styles.summaryText}>{job.summary}</p>
                  </div>
                </div>
                
                <div className={styles.jobSummarySection}>
                  <h2 className={styles.sectionTitle}>Your Role</h2>
                  <div className={styles.sectionContent}>
                    <p className={styles.summaryText}>{job.role}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Requirements Section */}
            <div className={styles.frameParent7}>
              <div className={styles.requirementsWrapper}>
                <h2 className={styles.requirements}>Requirements</h2>
              </div>
              <div className={styles.requirementsList}>
                <div className={styles.requirementsGrid}>
                  {job.requirements.map((requirement, index) => (
                    <div key={index} className={styles.requirementCard}>
                      <div className={styles.requirementNumber}>
                        {String(index + 1).padStart(2, '0')}
                      </div>
                      <div className={styles.requirementContent}>
                        <p className={styles.requirementText}>{requirement}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ideal Candidate Section */}
            <div className={styles.frameWrapper2}>
              <div className={styles.idealCandidateParent}>
                <h2 className={styles.idealCandidate}>Ideal Candidate</h2>
                <div className={styles.idealDescription}>
                  <div className={styles.theIdealCandidateContainer}>
                    <p className={styles.theIdealCandidate}>
                      The ideal candidate is someone who embodies the following
                      qualities and traits:
                    </p>
                  </div>
                </div>
                <section className={styles.candidateQualitiesWrapper}>
                  <div className={styles.candidateQualities}>
                    <div className={styles.qualitiesColumn}>
                      {job.idealCandidate.slice(0, Math.ceil(job.idealCandidate.length / 2)).map((quality, index) => (
                        <div key={index} className={styles.qualityItem}>
                          <span className={styles.qualityBullet}>•</span>
                          <span className={styles.qualityText}>{quality}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.qualitiesColumn}>
                      {job.idealCandidate.slice(Math.ceil(job.idealCandidate.length / 2)).map((quality, index) => (
                        <div key={index} className={styles.qualityItem}>
                          <span className={styles.qualityBullet}>•</span>
                          <span className={styles.qualityText}>{quality}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Responsibilities Section */}
            <div className={styles.frameWrapper3}>
              <div className={styles.frameParent8}>
                <div className={styles.whatYoullDoWrapper}>
                  <h2 className={styles.requirements}>What You'll Do</h2>
                </div>
                <div className={styles.responsibilitiesGrid}>
                  {job.responsibilities.map((responsibility, index) => (
                    <div key={index} className={styles.responsibilityCard}>
                      <div className={styles.responsibilityNumber}>
                        {String(index + 1).padStart(2, '0')}
                      </div>
                      <div className={styles.responsibilityContent}>
                        <p className={styles.responsibilityText}>{responsibility}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* What We Offer Section */}
            <section className={styles.frameSection}>
              <div className={styles.youShouldntApplyParent}>
                <h2 className={styles.youShouldntApply}>What We Offer</h2>
                <div className={styles.youWantANormal95ThisRoWrapper}>
                  <div className={styles.youWantAContainer}>
                    <div className={styles.offersList}>
                      {job.whatWeOffer.map((offer, index) => (
                        <div key={index} className={styles.offerItem}>
                          <span className={styles.offerBullet}>•</span>
                          <span className={styles.offerText}>{offer}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* You Shouldn't Apply Section */}
            <section className={styles.frameSection}>
              <div className={styles.youShouldntApplyParent}>
                <h2 className={styles.youShouldntApply}>You Shouldn't Apply</h2>
                <div className={styles.youWantANormal95ThisRoWrapper}>
                  <div className={styles.youWantAContainer}>
                    <div className={styles.offersList}>
                      <div className={styles.offerItem}>
                        <span className={styles.offerBullet}>•</span>
                        <span className={styles.offerText}>You want a normal 9-5. This role is NOT easy & requires an all-in mentality. We're looking for an applicant who will put in the work that others won't.</span>
                      </div>
                      <div className={styles.offerItem}>
                        <span className={styles.offerBullet}>•</span>
                        <span className={styles.offerText}>You are married to your ideas or cannot take creative criticism.</span>
                      </div>
                      <div className={styles.offerItem}>
                        <span className={styles.offerBullet}>•</span>
                        <span className={styles.offerText}>You want a part-time gig and the ability to work with multiple clients.</span>
                      </div>
                      <div className={styles.offerItem}>
                        <span className={styles.offerBullet}>•</span>
                        <span className={styles.offerText}>If you can't handle stress and pressure.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Think You're a Good Fit Section - Final section */}
            <section className={styles.goodFitSection}>
              <div className={styles.goodFitContainer}>
                <h2 className={styles.goodFitTitle}>Think you're a good fit?</h2>
                <button
                  className={styles.applyNowButton}
                  onClick={handleApplyClick}
                  aria-label={`Apply now for ${job.title} position`}
                >
                  <span className={styles.applyNowText}>Apply Now</span>
                </button>
              </div>
            </section>
          </div>
        </main>
        {/* Footer removed - page ends after the Apply Now section */}
      </main>
    </div>
  );
};

export default CareersPage1;