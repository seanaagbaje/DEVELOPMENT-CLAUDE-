import React, { useEffect } from "react";
import "./style.css";

// Changed to named export to match your import in Root.js
export const HeroPage = () => {
  useEffect(() => {
    // Additional initialization can go here if needed
  }, []);

  return (
    <div className="hero-page">
      <div className="hero-container">
        {/* Left side - Text content */}
        <div className="hero-content">
          <h1 className="hero-title">
            <span>The New </span>
            <span className="highlight">Gold </span>
            <span>Standard in Trading Education.</span>
          </h1>
          <p className="hero-description">
            <span className="regular">
              TradeIT is the first elite trading education platform built
              like a real university.{" "}
            </span>
            <span className="bold">
              Structured. Strategic. Complete with real academic mentorship.
            </span>
          </p>
          <button className="apply-button">
            <span>Apply now</span>
          </button>
        </div>

        {/* Right side - Scrolling cards */}
        <div className="cards-container">
          <div className="scrolling-cards">
          {/* First row - Mixed cards */}
            <div className="card-row card-row-1">
              {/* Foundations of the Stock Market */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (0).png" alt="Foundations of the Stock Market" />
                </div>
                <div className="card-content">
                  <div className="card-category category-fundamentals">Fundamentals</div>
                  <h3 className="card-title">Foundations of the Stock Market</h3>
                  <p className="card-description">
                    Master equity markets through structured, expert-led learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">64%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Foreign Exchange Principles */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (1).png" alt="Foreign Exchange Principles" />
                </div>
                <div className="card-content">
                  <div className="card-category category-principles">Principles</div>
                  <h3 className="card-title">Foreign Exchange Principles</h3>
                  <p className="card-description">
                    Boost retention while learning how global currencies move in real time.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">72%</span>
                    <span className="metric-label">Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Options Trading & Derivatives */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (2).png" alt="Options Trading & Derivatives" />
                </div>
                <div className="card-content">
                  <div className="card-category category-derivatives">Derivatives</div>
                  <h3 className="card-title">Options Trading & Derivatives</h3>
                  <p className="card-description">
                    Learn calls and puts with premium-income strategies and live sessions.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">59%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Retail Market Behavior & Strategy */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (3).png" alt="Retail Market Behavior & Strategy" />
                </div>
                <div className="card-content">
                  <div className="card-category category-strategy">Strategy</div>
                  <h3 className="card-title">Retail Market Behavior & Strategy</h3>
                  <p className="card-description">
                    Decode sentiment trends through case based learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">70%</span>
                    <span className="metric-label">More Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Institutional Trading Logic */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (4).png" alt="Institutional Trading Logic" />
                </div>
                <div className="card-content">
                  <div className="card-category category-trading-logic">Trading Logic</div>
                  <h3 className="card-title">Institutional Trading Logic</h3>
                  <p className="card-description">
                    Gain mastery with real-world hedge fund and bank simulations.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">63%</span>
                    <span className="metric-label">Faster Mastery</span>
                  </div>
                </div>
              </div>
              
              {/* Candlestick Formations & Structure */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (5).png" alt="Candlestick Formations & Structure" />
                </div>
                <div className="card-content">
                  <div className="card-category category-candlestick">Candlestick</div>
                  <h3 className="card-title">Candlestick Formations & Structure</h3>
                  <p className="card-description">
                    Decode price action with proven candlestick confirmation methods.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">68%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Duplicate set for seamless scrolling */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (0).png" alt="Foundations of the Stock Market" />
                </div>
                <div className="card-content">
                  <div className="card-category">Fundamentals</div>
                  <h3 className="card-title">Foundations of the Stock Market</h3>
                  <p className="card-description">
                    Master equity markets through structured, expert-led learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">64%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (1).png" alt="Foreign Exchange Principles" />
                </div>
                <div className="card-content">
                  <div className="card-category category-principles">Principles</div>
                  <h3 className="card-title">Foreign Exchange Principles</h3>
                  <p className="card-description">
                    Boost retention while learning how global currencies move in real time.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">72%</span>
                    <span className="metric-label">Retention</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Second row - Mixed cards in different order */}
            <div className="card-row card-row-2">
              {/* Economic Algorithm Training */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (6).png" alt="Economic Algorithm Training" />
                </div>
                <div className="card-content">
                  <div className="card-category category-algorithm">Algorithm</div>
                  <h3 className="card-title">Economic Algorithm Training</h3>
                  <p className="card-description">
                    Learn algorithmic trade triggers and cycles with higher engagement.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">74%</span>
                    <span className="metric-label">Higher Engagement</span>
                  </div>
                </div>
              </div>
              
              {/* Strategic Trading Plan Development */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (7).png" alt="Strategic Trading Plan Development" />
                </div>
                <div className="card-content">
                  <div className="card-category category-trading-plan">Trading Plan</div>
                  <h3 className="card-title">Strategic Trading Plan Development</h3>
                  <p className="card-description">
                    Design a rule-based system through structured frameworks.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">3x</span>
                    <span className="metric-label">More Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Tax Optimization for Traders */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (8).png" alt="Tax Optimization for Traders" />
                </div>
                <div className="card-content">
                  <div className="card-category category-taxation">Taxation</div>
                  <h3 className="card-title">Tax Optimization for Traders</h3>
                  <p className="card-description">
                    Learn tax strategies with clear, guided walkthroughs.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">66%</span>
                    <span className="metric-label">Easier</span>
                  </div>
                </div>
              </div>
              
              {/* Emotional Intelligence in Trading */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (9).png" alt="Emotional Intelligence in Trading" />
                </div>
                <div className="card-content">
                  <div className="card-category category-emotional">Emotional Intelligence</div>
                  <h3 className="card-title">Emotional Intelligence in Trading</h3>
                  <p className="card-description">
                    Mental training for discipline and decision-making.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">3x</span>
                    <span className="metric-label">More Effective</span>
                  </div>
                </div>
              </div>
              
              {/* Account Setup & Brokerage Configuration */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (10).png" alt="Account Setup & Brokerage Configuration" />
                </div>
                <div className="card-content">
                  <div className="card-category category-accounts">Accounts</div>
                  <h3 className="card-title">Account Setup & Brokerage Configuration</h3>
                  <p className="card-description">
                    Set up your platform with guided walkthroughs and live help.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">57%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Live Interactive Mentorship Sessions */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (11).png" alt="Live Interactive Mentorship Sessions" />
                </div>
                <div className="card-content">
                  <div className="card-category category-live-sessions">Live Sessions</div>
                  <h3 className="card-title">Live Interactive Mentorship Sessions</h3>
                  <p className="card-description">
                    Complete courses more often with real-time coaching and support.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">92%</span>
                    <span className="metric-label">More Completion</span>
                  </div>
                </div>
              </div>
              
              {/* Duplicate set for seamless scrolling */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (6).png" alt="Economic Algorithm Training" />
                </div>
                <div className="card-content">
                  <div className="card-category">Algorithm</div>
                  <h3 className="card-title">Economic Algorithm Training</h3>
                  <p className="card-description">
                    Learn algorithmic trade triggers and cycles with higher engagement.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">74%</span>
                    <span className="metric-label">Higher Engagement</span>
                  </div>
                </div>
              </div>
              
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (7).png" alt="Strategic Trading Plan Development" />
                </div>
                <div className="card-content">
                  <div className="card-category">Trading Plan</div>
                  <h3 className="card-title">Strategic Trading Plan Development</h3>
                  <p className="card-description">
                    Design a rule-based system through structured frameworks.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">3x</span>
                    <span className="metric-label">More Retention</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Third row - Mixed cards in yet another order */}
            <div className="card-row card-row-3">
              {/* Curriculum-Based Assessment System */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (12).png" alt="Curriculum-Based Assessment System" />
                </div>
                <div className="card-content">
                  <div className="card-category category-curriculum">Curriculum</div>
                  <h3 className="card-title">Curriculum-Based Assessment System</h3>
                  <p className="card-description">
                    Boost retention through graded check-ins and applied learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">85%</span>
                    <span className="metric-label">Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Options Trading & Derivatives */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (2).png" alt="Options Trading & Derivatives" />
                </div>
                <div className="card-content">
                  <div className="card-category category-derivatives">Derivatives</div>
                  <h3 className="card-title">Options Trading & Derivatives</h3>
                  <p className="card-description">
                    Learn calls and puts with premium-income strategies and live sessions.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">59%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Retail Market Behavior & Strategy */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (3).png" alt="Retail Market Behavior & Strategy" />
                </div>
                <div className="card-content">
                  <div className="card-category category-strategy">Strategy</div>
                  <h3 className="card-title">Retail Market Behavior & Strategy</h3>
                  <p className="card-description">
                    Decode sentiment trends through case-based learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">70%</span>
                    <span className="metric-label">More Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Foreign Exchange Principles */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (1).png" alt="Foreign Exchange Principles" />
                </div>
                <div className="card-content">
                  <div className="card-category category-principles">Principles</div>
                  <h3 className="card-title">Foreign Exchange Principles</h3>
                  <p className="card-description">
                    Boost retention while learning how global currencies move in real time.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">72%</span>
                    <span className="metric-label">Retention</span>
                  </div>
                </div>
              </div>
              
              {/* Candlestick Formations & Structure */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (5).png" alt="Candlestick Formations & Structure" />
                </div>
                <div className="card-content">
                  <div className="card-category category-candlestick">Candlestick</div>
                  <h3 className="card-title">Candlestick Formations & Structure</h3>
                  <p className="card-description">
                    Decode price action with proven candlestick confirmation methods.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">68%</span>
                    <span className="metric-label">Faster</span>
                  </div>
                </div>
              </div>
              
              {/* Tax Optimization for Traders */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (8).png" alt="Tax Optimization for Traders" />
                </div>
                <div className="card-content">
                  <div className="card-category category-taxation">Taxation</div>
                  <h3 className="card-title">Tax Optimization for Traders</h3>
                  <p className="card-description">
                    Learn tax strategies with clear, guided walkthroughs.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">66%</span>
                    <span className="metric-label">Easier</span>
                  </div>
                </div>
              </div>
              
              {/* Duplicate set for seamless scrolling */}
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (12).png" alt="Curriculum-Based Assessment System" />
                </div>
                <div className="card-content">
                  <div className="card-category">Curriculum</div>
                  <h3 className="card-title">Curriculum-Based Assessment System</h3>
                  <p className="card-description">
                    Boost retention through graded check-ins and applied learning.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">85%</span>
                    <span className="metric-label">Retention</span>
                  </div>
                </div>
              </div>
              
              <div className="course-card">
                <div className="card-icon">
                  <img src="/Image (4).png" alt="Institutional Trading Logic" />
                </div>
                <div className="card-content">
                  <div className="card-category category-trading-logic">Trading Logic</div>
                  <h3 className="card-title">Institutional Trading Logic</h3>
                  <p className="card-description">
                    Gain mastery with real-world hedge fund and bank simulations.
                  </p>
                  <div className="card-metric">
                    <span className="metric-number">63%</span>
                    <span className="metric-label">Faster Mastery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* User reviews */}

          <div className="user-review bottom-review">
            <p className="review-text">
              TradeIT really transformed my trading.
            </p>
            <div className="review-author">
              <div className="author-avatar"></div>
              <div className="author-info">
                <span className="author-name">Hayden Y.</span>
                <span className="author-time">5:26PM</span>
              </div>
            </div>
          </div>



          {/* Disclaimer at bottom */}
          <div className="disclaimer-text white-text">
            Retention and learning improvement statistics are based on third party research comparing cohort-based learning to traditional self paced models. Individual results may vary.
          </div>
        </div>
      </div>

      {/* Background glow effect */}
      <div className="glow-effect">
        <div className="glow-circle"></div>
      </div>
    </div>
  );
};

// No default export needed when using named exports