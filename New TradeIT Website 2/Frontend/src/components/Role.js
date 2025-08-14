import { useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import styles from "./Role.module.css";

const Role = ({ 
  className = "", 
  role1AlignSelf, 
  role1Flex, 
  frame14,
  jobId,
  jobTitle,
  jobDescription,
  location,
  jobType,
  ...props // Capture any additional props like data attributes
}) => {
  const navigate = useNavigate();

  // Debug logging to track what props are received
  useEffect(() => {
    console.log("Role component props:", {
      jobId,
      jobTitle,
      jobDescription,
      location,
      jobType,
      className,
      additionalProps: props
    });
  }, [jobId, jobTitle, jobDescription, location, jobType, className, props]);

  const role1Style = useMemo(() => {
    return {
      alignSelf: role1AlignSelf,
      flex: role1Flex,
    };
  }, [role1AlignSelf, role1Flex]);

  // Enhanced button handler with extensive debugging
  const handleSubmitApplication = useCallback((event) => {
    console.log("Button clicked!", {
      jobId,
      jobTitle,
      eventType: event.type,
      target: event.target,
      currentTarget: event.currentTarget
    });

    // Prevent any default behavior and stop propagation
    event.preventDefault();
    event.stopPropagation();
    
    // Validate jobId exists and is not empty
    if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
      console.error('Invalid job ID provided:', {
        jobId,
        type: typeof jobId,
        jobTitle
      });
      alert(`Job information is not available for ${jobTitle || 'this position'}. Please contact support.`);
      return;
    }
    
    try {
      const targetPath = `/careers/${jobId.trim()}`;
      console.log('Attempting navigation to:', targetPath);
      
      // Navigate to the job details page
      navigate(targetPath);
      console.log('Navigation successful');
    } catch (error) {
      console.error('Navigation error:', error);
      alert("Unable to navigate to job details. Please try again.");
    }
  }, [jobId, jobTitle, navigate]);

  // Handle keyboard events for accessibility
  const handleKeyDown = useCallback((event) => {
    console.log("Key pressed:", event.key, "on job:", jobId);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSubmitApplication(event);
    }
  }, [handleSubmitApplication, jobId]);

  // Handle mouse events for debugging
  const handleMouseDown = useCallback((event) => {
    console.log("Mouse down on button:", {
      jobId,
      jobTitle,
      button: event.button,
      buttons: event.buttons
    });
  }, [jobId, jobTitle]);

  const handleMouseUp = useCallback((event) => {
    console.log("Mouse up on button:", {
      jobId,
      jobTitle,
      button: event.button
    });
  }, [jobId, jobTitle]);

  // Touch event handlers for mobile debugging
  const handleTouchStart = useCallback((event) => {
    console.log("Touch start on button:", {
      jobId,
      jobTitle,
      touches: event.touches.length
    });
  }, [jobId, jobTitle]);

  const handleTouchEnd = useCallback((event) => {
    console.log("Touch end on button:", {
      jobId,
      jobTitle,
      changedTouches: event.changedTouches.length
    });
  }, [jobId, jobTitle]);

  return (
    <section 
      className={[styles.role1, className].join(" ")} 
      style={role1Style}
      {...props} // Spread additional props
    >
      <div className={styles.role1Left}>
        <div className={styles.productDesignerParent}>
          {jobTitle && (
            <h2 className={styles.productDesigner}>{jobTitle}</h2>
          )}
          {jobDescription && (
            <h3 className={styles.wereLookingFor}>
              {jobDescription}
            </h3>
          )}
          <div className={styles.remoteParent}>
            {location && (
              <div className={styles.remote}>
                <img
                  className={styles.remoteIcon}
                  loading="lazy"
                  alt=""
                  src="/remote.svg"
                />
                <div className={styles.remoteWrapper}>
                  <div className={styles.remote1}>{location}</div>
                </div>
              </div>
            )}
            {jobType && (
              <div className={styles.remote}>
                <img
                  className={styles.briefcase09Icon}
                  loading="lazy"
                  alt=""
                  src="/briefcase09.svg"
                />
                <div className={styles.remoteWrapper}>
                  <div className={styles.fullTime1}>{jobType}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.role1Right}>
        <div className={styles.frameWrapper}>
          <button 
            className={styles.submitApplicationParent}
            onClick={handleSubmitApplication}
            onKeyDown={handleKeyDown}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            type="button"
            aria-label={`View more details for ${jobTitle || 'this position'}`}
            disabled={!jobId}
            data-job-id={jobId}
            data-job-title={jobTitle}
            style={{
              opacity: !jobId ? 0.5 : 1,
              cursor: !jobId ? 'not-allowed' : 'pointer',
              // Make button slimmer and more compact
              minHeight: '30px', // Reduced from 44px
              minWidth: '120px', // More specific width for "View More"
              maxWidth: '160px', // Prevent it from getting too wide
              height: '30px', // Fixed height for consistency
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              background: 'none',
              padding: '8px 16px', // More compact padding
              // Mobile-specific improvements
              touchAction: 'manipulation', // Prevents double-tap zoom on mobile
              WebkitTapHighlightColor: 'transparent', // Removes tap highlight on iOS
              userSelect: 'none', // Prevents text selection
              // Ensure the button is above other elements
              position: 'relative',
              zIndex: 10
            }}
          >
            <div className={styles.submitApplication}>View More</div>
            <img 
              className={styles.frameChild} 
              alt="" 
              src="/arrow-1.svg"
              style={{ 
                pointerEvents: 'none',
                userSelect: 'none'
              }} // Prevent img from interfering with clicks
            />
          </button>
        </div>
      </div>
    </section>
  );
};

Role.propTypes = {
  className: PropTypes.string,
  frame14: PropTypes.string,
  jobId: PropTypes.string.isRequired,
  jobTitle: PropTypes.string,
  jobDescription: PropTypes.string,
  location: PropTypes.string,
  jobType: PropTypes.string,
  role1AlignSelf: PropTypes.string,
  role1Flex: PropTypes.string,
};

export default Role;