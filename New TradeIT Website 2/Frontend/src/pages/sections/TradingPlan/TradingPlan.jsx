// TradingPlan.jsx
import React from "react";
import AutoVideo from "../../../components/AutoVideo"; // Adjust path as needed
import "./style.css";

export const TradingPlan = () => {
  const handleRequestPlan = () => {
    window.location.href = "/plan-page";
  };

  return (
    <div className="trading-plan">
      <div className="trading-plan-container">
        {/* Left side content */}
        <div className="trading-plan-content">
          <div className="trading-plan-text">
            <div className="receive-personalized">
              RECEIVE PERSONALIZED GUIDANCE
            </div>
            <p className="start-with-a-plan">
              <span className="plan-heading-main">
                Start with a Plan Built for Precision.{" "}
              </span>
              <span className="plan-heading-highlight">On the house.</span>
            </p>
            <p className="trading-plan-description">
              <span className="description-text">
                A proper trading plan is the foundation of real success. That's
                why we offer a
              </span>
              <span className="description-bold"> fully customized</span>
              <span className="description-text">
                {" "}
                roadmap to help you begin your journey with clarity, structure,
                and intention
              </span>
              <span className="description-highlight"> at no cost to you</span>
              <span className="description-emphasis">.</span>
            </p>
            <button
              onClick={handleRequestPlan}
              className="plan-button mobile-friendly-btn"
              style={{
                textDecoration: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <span className="button-text">Request My Plan</span>
            </button>
          </div>
        </div>
        {/* Right side laptop */}
        <div className="laptop-container">
          {/* Background circles/waves */}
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
              src="/Plan Page_2.mp4"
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

export default TradingPlan;