// OverlapGroupWrapper.jsx
import React from "react";
import AutoVideo from "../../../components/AutoVideo"; // Adjust path as needed
import "./style.css";

export const OverlapGroupWrapper = () => {
  const handleViewMore = () => {
    window.location.href = "/accelerated";
  };

  return (
    <div className="trading-plan">
      <div className="trading-plan-container">
        {/* Left side content (unchanged) */}
        <div className="trading-plan-content">
          <div className="trading-plan-text">
            <div className="receive-personalized">
              OUR ACCELERATOR PROGRAM
            </div>
            <p className="start-with-a-plan">
              <span className="plan-heading-main">
                Accelerated Structured.{" "}
              </span>
              <span
                className="plan-heading-highlight"
                style={{ whiteSpace: "nowrap" }}
              >
                Reserved for the committed.
              </span>
            </p>
            <p className="trading-plan-description">
              <span className="description-text">
                Not everyone is ready to accelerate. But if you are this is
                where you do it.
              </span>
            </p>
            <button
              onClick={handleViewMore}
              className="plan-button mobile-friendly-btn"
              style={{
                textDecoration: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <span className="button-text">View More</span>
            </button>
          </div>
        </div>
        {/* Right side laptop */}
        <div className="laptop-container">
          {/* Background circles/waves (moved inside laptop-container) */}
          <div className="hogwart-waves">
            <div className="waves-container">
              <div className="ellipse" />
              <div className="ellipse-inner" />
              <div className="ellipse-2" />
              <div className="ellipse-3" />
              <div className="ellipse-4" />
            </div>
          </div>
          <div className="laptop-content">
            <img
              className="laptop-frame"
              alt="Laptop frame"
              src="https://c.animaapp.com/4UCeG3Rb/img/pngimg-com---laptop-png101816-1-1.png"
            />
            {/* Video replacing the laptop screen image - now wrapped with AutoVideo */}
            <AutoVideo
              src="/ACCELERATOR PROGRAM.mp4"
              className="laptop-screen"
              loop={true}
              style={{
                position: 'absolute',
                top: '8%',
                left: '12%',
                width: '76%',
                height: '76%',
                objectFit: 'cover'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverlapGroupWrapper;