import React from "react";
import PropTypes from "prop-types";

const Container = ({ className = "" }) => {
  const numberImages = {
    1: "/1.png",
    2: "/2.png",
    3: "/3.png",
    4: "/4.png",
    5: "/5.png",
    6: "/6.png"
  };

  const steps = [
    { num: 1, title: "You Apply", desc: "Submit your application to be considered. We only accept students who demonstrate the drive and ability to succeed in this program." },
    { num: 2, title: "We Vet Every Applicant", desc: "Our admissions team carefully reviews every submission to ensure you're in the best position to benefit from this education." },
    { num: 3, title: "3 Cohorts Per Year", desc: "TradeIT runs three 60-day residency sprints per year. After each residency, we spend a month reviewing applications for the next intake." },
    { num: 4, title: "Acceptance & Rejection Letters", desc: "The 2nd week of every 3rd month, starting on the 7th day, we send out acceptance and rejection letters." },
    { num: 5, title: "Denied? You Can Request Reconsideration", desc: "If not accepted initially, request a review. Showing growth or determination could change the outcome." },
    { num: 6, title: "We accept only a limited number of students per residency", desc: "Due to the high demand and exclusivity of this program, not all applicants will be admitted." }
  ];

  const pairs = [
    [steps[0], steps[1]],
    [steps[2], steps[3]],
    [steps[4], steps[5]]
  ];

  // Styles
  const containerStyle = {
    width: "100%", maxWidth: "1488px", margin: "0 auto",
    padding: "0 20px", boxSizing: "border-box",
    color: "#FFFFFF", fontFamily: "Inter, sans-serif",
    position: "relative"
  };
  const titleSectionStyle = { textAlign: "center", padding: "0 20px 40px" };
  const stepRowStyle = {
    display: "flex", justifyContent: "space-between",
    flexWrap: "wrap", gap: "60px",
    margin: "0 auto 60px", maxWidth: "1200px"
  };
  const stepItemStyle = {
    position: "relative", flex: "1 1 45%",
    minWidth: "300px", padding: "10px 20px 10px 30px",
    boxSizing: "border-box", overflow: "visible"
  };
  const numberImageStyle = {
    position: "absolute", top: "15px", left: "15px",
    zIndex: 1, objectFit: "contain"
  };
  const textContainerStyle = {
    position: "relative", zIndex: 2,
    paddingLeft: "180px", paddingTop: "10px", paddingRight: "15px",
    boxSizing: "border-box"
  };
  const titleTextStyle = {
    margin: 0, marginBottom: "10px",
    fontWeight: 800, color: "#FFFFFF",
    position: "relative",
    textShadow: "0 0 5px rgba(255,255,255,0.5)",
    animation: "sparkleGlow 3s infinite linear"
  };
  const descTextStyle = { margin: 0, color: "#FFFFFF", opacity: 0.85 };

  const extraStyles = `
    /* Fluid scaling */
    .title-text {
      font-size: clamp(32px, 5vw, 20px);
      line-height: 1.2;
      white-space: normal;
      overflow: visible;
    }
    .desc-text {
      font-size: clamp(16px, 3.5vw, 14px);
      line-height: 1.5;
      white-space: normal;
      overflow-wrap: break-word;
    }

    /* Enhanced Sparkle Glow */
    @keyframes sparkleGlow {
      0% { text-shadow: 0 0 5px rgba(255,255,255,0.3); }
      25% { text-shadow: 0 0 8px rgba(255,255,255,0.6), 0 0 12px rgba(255,255,255,0.4); }
      50% { text-shadow: 0 0 10px rgba(255,255,255,0.8), 0 0 15px rgba(255,255,255,0.5); }
      75% { text-shadow: 0 0 8px rgba(255,255,255,0.6), 0 0 12px rgba(255,255,255,0.4); }
      100% { text-shadow: 0 0 5px rgba(255,255,255,0.3); }
    }

    /* Multiple Sparkle Points */
    .title-sparkle {
      position: relative;
      overflow: visible;
    }

    /* Generate multiple sparkle points using pseudo-elements and custom attributes */
    .title-sparkle::before, 
    .title-sparkle::after,
    .title-sparkle .sparkle-dot-1,
    .title-sparkle .sparkle-dot-4,
    .title-sparkle .sparkle-dot-5,
    .title-sparkle .sparkle-dot-7,
    .title-sparkle .sparkle-dot-8,
    .title-sparkle .sparkle-dot-9,
    .title-sparkle .sparkle-dot-10,
    .title-sparkle .sparkle-dot-11,
    .title-sparkle .sparkle-dot-12 {
      content: '';
      position: absolute;
      width: 3px; 
      height: 3px;
      background: white;
      border-radius: 50%;
      opacity: 0;
      pointer-events: none;
    }

    /* Main sparkles (before/after) */
    .title-sparkle::before {
      animation: sparklePoint 4.7s infinite ease-out;
      top: 2px; 
      left: 5%; 
    }
    .title-sparkle::after {
      animation: sparklePoint 3.8s infinite ease-out 0.7s;
      bottom: 2px; 
      left: 3%;
    }

    /* Left sparkle points */
    .sparkle-dot-1 {
      animation: sparklePoint 5.3s infinite ease-out 0.3s !important;
      top: 0 !important; 
      left: 12% !important;
    }
    .sparkle-dot-4 {
      animation: sparklePoint 3.5s infinite ease-out 1.8s !important;
      top: 15% !important; 
      left: 5% !important;
    }
    .sparkle-dot-5 {
      animation: sparklePoint 7.2s infinite ease-out 2.3s !important;
      top: 3px !important; 
      left: 30% !important;
    }
    
    /* New left sparkles */
    .sparkle-dot-7 {
      animation: sparklePoint 4.1s infinite ease-out 0.2s !important;
      top: 8px !important; 
      left: 9% !important;
    }
    .sparkle-dot-8 {
      animation: sparklePoint 5.8s infinite ease-out 1.3s !important;
      top: 5px !important; 
      left: 18% !important;
    }
    .sparkle-dot-9 {
      animation: sparklePoint 3.9s infinite ease-out 0.6s !important;
      top: 22% !important; 
      left: 2% !important;
    }
    
    /* Center sparkles */
    .sparkle-dot-10 {
      animation: sparklePoint 4.6s infinite ease-out 1.5s !important;
      top: 10% !important; 
      left: 40% !important;
    }
    .sparkle-dot-11 {
      animation: sparklePoint 6.3s infinite ease-out 0.9s !important;
      bottom: 5px !important; 
      left: 45% !important;
    }
    .sparkle-dot-12 {
      animation: sparklePoint 5.1s infinite ease-out 1.7s !important;
      top: 8px !important; 
      left: 55% !important;
    }

    /* Enhanced sparkle animation with variable size */
    @keyframes sparklePoint {
      0% { transform: scale(0); opacity: 0; }
      10% { transform: scale(1.2); opacity: 0.9; }
      20% { transform: scale(0.8); opacity: 0.7; }
      30% { transform: scale(1.5); opacity: 0.8; }
      40% { transform: scale(0.6); opacity: 0.5; }
      50% { transform: scale(0); opacity: 0; }
      100% { transform: scale(0); opacity: 0; }
    }

    /* Description sparkles completely removed */
    .desc-text {
      position: relative;
    }
    
    @keyframes descSparkle {
      0% { transform: scale(0); opacity: 0; }
      10% { transform: scale(1); opacity: 0.6; }
      20% { transform: scale(0.5); opacity: 0.3; }
      30% { transform: scale(0); opacity: 0; }
      100% { transform: scale(0); opacity: 0; }
    }

    /* DESKTOP & LAPTOP (≥992px) – two-column, even steps flipped */
    @media (min-width: 992px) {
      /* odd steps: number left, text padding-left */
      .step-item:not(.even-step) .text-container {
        padding-left: 240px !important; padding-right: 0 !important;
      }
      .step-item:not(.even-step) .number-image {
        left: 0 !important; right: auto !important;
      }

      /* even steps: also number left, text padding-left */
      .step-item.even-step .text-container {
        padding-left: 240px !important; padding-right: 0 !important;
      }
      .step-item.even-step .even-number {
        left: 0 !important; right: auto !important;
      }
    }

    /* Tablet: single-col zig-zag */
    @media (max-width: 992px) {
      .step-row {
        flex-direction: column;
        align-items: center;
        gap: 40px;
        margin-bottom: 50px !important;
      }
      .step-item {
        width: 90% !important;
        max-width: 600px !important;
        padding: 20px !important;
      }
      .step-item:not(.even-step) { align-self: flex-start !important; }
      .step-item.even-step {
        align-self: flex-end !important;
        text-align: right !important;
      }
      .step-item .number-image,
      .step-item .even-number {
        top: 20px !important;
        height: 160px !important;
      }
      .step-item:not(.even-step) .text-container {
        padding-left: 140px !important;
        padding-right: 15px !important;
      }
      .step-item.even-step .text-container {
        padding-right: 140px !important;
        padding-left: 15px !important;
      }
    }

    /* Mobile: reduce title-size so it always fits */
    @media (max-width: 576px) {
      .step-item {
        width: 100% !important;
        padding: 15px !important;
      }
      .step-item .number-image,
      .step-item .even-number {
        top: 10px !important;
        height: 130px !important;
      }
      .step-item:not(.even-step) .text-container {
        padding-left: 120px !important;
      }
      .step-item.even-step .text-container {
        padding-right: 120px !important;
      }
      /* FIXED mobile title size */
      .title-text {
        font-size: 18px !important;
        line-height: 1.2 !important;
      }
    }    
  `;

  return (
    <div className={`container ${className}`} style={containerStyle}>
      <style>{extraStyles}</style>

      {/* Header */}
      <div style={titleSectionStyle}>
        <h1 style={{
          margin: 0,
          fontWeight: 400,
          fontSize: "clamp(48px, 6vw, 32px)",
          lineHeight: "1.2",
          color: "#6366f1",
          fontFamily: "Manrope, sans-serif"
        }}>
          How it works
        </h1>
        <h2 style={{
          margin: "0 0 15px",
          fontSize: "clamp(36px, 5vw, 24px)",
          lineHeight: 1.2,
          fontWeight: 800,
          fontFamily: "Manrope, sans-serif"
        }}>
          The Application Process.
        </h2>
        <p style={{
          margin: "0 auto",
          maxWidth: "800px",
          fontSize: "clamp(16px, 2.5vw, 16px)",
          letterSpacing: "0.02em",
          lineHeight: 1.5,
          textAlign: "center"
        }}>
          TradeIT Accelerated is not for everyone. Our in-depth application process ensures that only the most committed, high-potential students are accepted into our Residency Program.
        </p>
      </div>

      {/* Steps */}
      {pairs.map((pair, rowIndex) => (
        <div key={rowIndex} className="step-row" style={stepRowStyle}>
          {pair.map((step, idx) => {
            const isEven = idx === 1;
            return (
              <div
                key={step.num}
                className={`step-item${isEven ? " even-step" : ""}`}
                style={stepItemStyle}
              >
                <img
                  className={isEven ? "even-number" : "number-image"}
                  src={numberImages[step.num]}
                  alt={`Number ${step.num}`}
                  style={{
                    ...numberImageStyle,
                    height: "200px",
                    left: isEven ? "auto" : 0,
                    right: isEven ? 0 : "auto"
                  }}
                />
                <div className="text-container" style={textContainerStyle}>
                  <h3 className="title-sparkle title-text" style={{...titleTextStyle, position: "relative"}}>
                    {step.title}
                    {/* Only left and center sparkle dots */}
                    <span className="sparkle-dot-1"></span>
                    <span className="sparkle-dot-4"></span>
                    <span className="sparkle-dot-5"></span>
                    <span className="sparkle-dot-7"></span>
                    <span className="sparkle-dot-8"></span>
                    <span className="sparkle-dot-9"></span>
                    <span className="sparkle-dot-10"></span>
                    <span className="sparkle-dot-11"></span>
                    <span className="sparkle-dot-12"></span>
                  </h3>
                  <p className="desc-text" style={descTextStyle}>
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {/* Decorative ellipse */}
      <div style={{
        position: "absolute",
        bottom: "-400px",
        right: "-100px",
        opacity: 0.4
      }}>
        <img
          src="/ellipse-38.svg"
          alt=""
          loading="lazy"
          style={{ height: "614.7px", width: "614.7px", objectFit: "contain" }}
        />
      </div>
    </div>
  );
};

Container.propTypes = {
  className: PropTypes.string
};

export default Container;