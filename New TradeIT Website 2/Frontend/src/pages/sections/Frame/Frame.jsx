import React from "react";
import "./style.css";

export const Frame = () => {
  return (
    <div className="frame" id="mission-vision">
      <div className="container">
        <div className="frame-content">
          <div className="mission">
            <div className="text-wrapper-31">Mission</div>
            <p className="at-tradeit-our">
              <span className="text-wrapper-32">
                At TradeIT, our mission is to redefine trading education through{" "}
              </span>
              <span className="text-wrapper-33">
                structure, mentorship, and academic rigor
              </span>
              <span className="text-wrapper-32">
                .<br />
                We exist to equip disciplined individuals with the tools, mindset, and strategic thinking required to demystify the world of trading, navigate markets with confidence, ultimately, empowering them to increase their financial capacity to{" "}
              </span>
              <span className="text-wrapper-33">
                lead with purpose.
                <br />
              </span>
            </p>
          </div>
          <div className="vision">
            <div className="text-wrapper-34">Vision</div>
            <p className="at-tradeit-we">
              <span className="text-wrapper-33">
                At TradeIT, we envision building the most influential financial
                education institution
              </span>
              <span className="text-wrapper-32">. One that delivers </span>
              <span className="text-wrapper-33">real results,</span>
              <span className="text-wrapper-32">
                {" "}
                transforms lives, and reshapes the way people approach money.
                Beyond financial success, we're committed to cultivating a mindset
                of{" "}
              </span>
              <span className="text-wrapper-33">stewardship, discipline</span>
              <span className="text-wrapper-32">, and</span>
              <span className="text-wrapper-33"> long-term wealth creation</span>
              <span className="text-wrapper-32">
                {" "}
                  ultimately, empowering individuals to become not just{" "}
              </span>
              <span className="text-wrapper-33">
                better traders, but better people.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};