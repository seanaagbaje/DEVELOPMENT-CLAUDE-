// OverlapWrapper.jsx
import React from "react";
import AutoVideo from "../../../components/AutoVideo"; // Adjust path as needed
import "./style.css";

export const OverlapWrapper = () => {
  const handleApplyNow = () => {
    window.location.href = "/application-page";
  };

  return (
    <div className="overlap-wrapper">
      <div className="overlap-content">
        {/* Background circles/waves */}
        <div className="hogwart-waves-2">
          <div className="overlap-group-2">
            <div className="ellipse-5" />
            <div className="ellipse-6" />
            <div className="ellipse-7" />
            <div className="ellipse-8" />
            <div className="ellipse-9" />
          </div>
        </div>
        {/* Left side content */}
        <div className="frame-5">
          <div className="content-wrapper">
            <button
              onClick={handleApplyNow}
              className="apply-now mobile-friendly-btn"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'none'
              }}
            >
              APPLY NOW
            </button>
            <p className="text-wrapper-12">Earn Your Seat. <span className="shine">Join the Cohort.</span></p>
            <p className="at-tradeit-we-don-t">
              <span className="text-wrapper-13">
                At TradeIT, we don't just accept applicants we select the few who
                prove they're ready. Our rigorous admissions process is designed
                to reveal
              </span>
              <span className="text-wrapper-14">
                {" "}
                strategic thinkers, disciplined performers, and those prepared to
                excel under structure.
                <br />
              </span>
              <span className="text-wrapper-13">If that sounds like you, </span>
              <span className="text-wrapper-15">it starts here</span>
              <span className="text-wrapper-13">.</span>
            </p>
            <button
              onClick={handleApplyNow}
              className="frame-6 mobile-friendly-btn"
              style={{
                textDecoration: 'none',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              <span className="text-wrapper-11">Apply now</span>
            </button>
          </div>
        </div>
        {/* Right side laptop */}
        <div className="laptop-2">
          <div className="laptop-content">
            <img
              className="pngimg-com-laptop-2"
              alt="Laptop frame"
              src="https://c.animaapp.com/4UCeG3Rb/img/pngimg-com---laptop-png101816-1-1.png"
            />
            {/* Video replacing the laptop screen image - now wrapped with AutoVideo */}
            <AutoVideo
              src="/APP Portal_6.mp4"
              className="image-2"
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

export default OverlapWrapper;
