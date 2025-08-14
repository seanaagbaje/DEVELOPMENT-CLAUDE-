"use client"

import React, { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { ArrowLeft, CheckCircle, X, ChevronDown, ChevronUp } from "lucide-react"
import PropTypes from 'prop-types'

// Accordion Item Component with external control
const AccordionItem = ({ title, children, isOpen = null, onToggle = null }) => {
  const [open, setOpen] = useState(false);

  const isControlled = isOpen !== null;
  const visible = isControlled ? isOpen : open;

  const handleClick = () => {
    if (isControlled && onToggle) {
      onToggle();
    } else if (!isControlled) {
      setOpen(!open);
    }
  };

  return (
    <div className="accordion-item">
      <button
        className="accordion-header"
        onClick={handleClick}
      >
        <span>{title}</span>
        <span className="chevron">{visible ? <ChevronUp size={20} /> : <ChevronDown size={20} />}</span>
      </button>
      {visible && <div className="accordion-content">{children}</div>}
    </div>
  );
};

AccordionItem.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  isOpen: PropTypes.bool,
  onToggle: PropTypes.func,
};

const TermsConditionsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [expandAllTerms, setExpandAllTerms] = useState(false);
  const [expandAllPrivacy, setExpandAllPrivacy] = useState(false);
  const [termsItemsOpen, setTermsItemsOpen] = useState({});
  const [privacyItemsOpen, setPrivacyItemsOpen] = useState({});

  useEffect(() => {
    // Handle keyboard events for popup-like behavior
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleBack();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleBack = () => {
    // Check if there's a previous page in history
    if (window.history.length > 1) {
      navigate(-1); // Go back to previous page
    } else {
      // If no history, go to home page
      navigate('/');
    }
  };

  const handleContinue = () => {
    navigate('/auth', {
      state: {
        signUp: true,
        formData: {
          // Preserve any existing data
          ...location.state?.formData
        }
      }
    })
  }

  const toggleTermsItem = (index) => {
    setTermsItemsOpen(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const togglePrivacyItem = (index) => {
    setPrivacyItemsOpen(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleExpandAllTerms = () => {
    const newState = !expandAllTerms;
    setExpandAllTerms(newState);
    
    // Set all terms items to the new state
    const newTermsState = {};
    for (let i = 1; i <= 15; i++) {
      newTermsState[i] = newState;
    }
    setTermsItemsOpen(newTermsState);
  };

  const handleExpandAllPrivacy = () => {
    const newState = !expandAllPrivacy;
    setExpandAllPrivacy(newState);
    
    // Set all privacy items to the new state
    const newPrivacyState = {};
    const privacyItems = ['intro', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    privacyItems.forEach(item => {
      newPrivacyState[item] = newState;
    });
    setPrivacyItemsOpen(newPrivacyState);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <style>{`
        .terms-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #1a1a2e 0%, #0f0f23 100%);
          color: #e0e0e0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        .background-container {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          z-index: 0;
        }

        .floating-element1,
        .floating-element2,
        .floating-element3 {
          position: absolute;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
          border-radius: 50%;
          filter: blur(80px);
        }

        .floating-element1 {
          width: 400px;
          height: 400px;
          top: -200px;
          left: -200px;
          animation: float 20s ease-in-out infinite;
        }

        .floating-element2 {
          width: 600px;
          height: 600px;
          bottom: -300px;
          right: -300px;
          animation: float 25s ease-in-out infinite reverse;
        }

        .floating-element3 {
          width: 500px;
          height: 500px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: float 30s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -30px) scale(1.05); }
          66% { transform: translate(-30px, 20px) scale(0.95); }
        }

        .close-button {
          position: fixed;
          top: 2rem;
          right: 2rem;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          z-index: 1000;
        }

        .close-button:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.1);
        }

        .scroll-to-bottom {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          border: none;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(59, 130, 246, 0.4);
          transition: all 0.3s ease;
          z-index: 1000;
        }

        .scroll-to-bottom:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 30px rgba(59, 130, 246, 0.6);
        }

        .content-container {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .header {
          text-align: center;
          margin-bottom: 4rem;
          padding-top: 4rem;
        }

        .main-title {
          font-size: 3.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
        }

        .subtitle {
          font-size: 1.25rem;
          color: #9ca3af;
          max-width: 600px;
          margin: 0 auto;
        }

        .section {
          margin-bottom: 4rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 600;
          color: #f3f4f6;
        }

        .accordion-toggle-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 0.5rem 1.2rem;
          color: #e0e0e0;
          font-weight: 500;
          font-size: 0.9rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .accordion-toggle-btn:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
        }

        .glassmorphism-container {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 3rem;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .content-wrapper {
          color: #e5e7eb;
          line-height: 1.8;
        }

        .accordion-item {
          margin-bottom: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          padding-top: 1rem;
        }

        .accordion-header {
          width: 100%;
          background: none;
          border: none;
          color: #3b82f6;
          font-size: 1.25rem;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0;
          transition: all 0.3s ease;
        }

        .accordion-header:hover {
          color: #8b5cf6;
          transform: translateX(4px);
        }

        .accordion-content {
          margin-top: 0.5rem;
          padding-left: 0.5rem;
          animation: fadeIn 0.3s ease-in-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .chevron {
          transition: transform 0.3s ease;
        }

        .content-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-top: 2rem;
          margin-bottom: 1rem;
          color: #3b82f6;
        }

        .content-text {
          margin-bottom: 1.5rem;
          color: #d1d5db;
        }

        .content-list {
          margin: 1rem 0 1.5rem 2rem;
          color: #d1d5db;
        }

        .content-list li {
          margin-bottom: 0.75rem;
          position: relative;
          padding-left: 0.5rem;
        }

        .content-list li strong {
          color: #e5e7eb;
          font-weight: 600;
        }

        .effective-date {
          font-style: italic;
          color: #9ca3af;
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 8px;
          border-left: 4px solid #3b82f6;
        }

        .contact-info {
          font-style: normal;
          color: #d1d5db;
          margin-top: 1rem;
          line-height: 1.8;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .footer-spacer {
          height: 100px;
        }

        @media (max-width: 768px) {
          .main-title {
            font-size: 2.5rem;
          }

          .section-title {
            font-size: 2rem;
          }

          .section-header {
            flex-direction: column;
            align-items: stretch;
          }

          .glassmorphism-container {
            padding: 2rem;
          }

          .content-container {
            padding: 1rem;
          }
        }
      `}</style>

      {/* Background decorative elements */}
      <div className="background-container">
        <div className="floating-element1"></div>
        <div className="floating-element2"></div>
        <div className="floating-element3"></div>
      </div>

      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block opacity-20">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden opacity-20">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg"
          alt="Mobile Background"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Close button */}
      <button onClick={handleBack} className="close-button" aria-label="Close">
        <X size={24} />
      </button>

      <div className="content-container">
        {/* Header */}
        <div className="header">
          <h1 className="main-title">Terms & Privacy</h1>
          <p className="subtitle">
            Please review our terms of service and privacy policy to understand how we protect and serve you.
          </p>
        </div>

        {/* Terms & Conditions Section */}
        <section className="section" id="terms">
          <div className="section-header">
            <h2 className="section-title">Terms of Service</h2>
            <button
              className="accordion-toggle-btn"
              onClick={handleExpandAllTerms}
            >
              {expandAllTerms ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {expandAllTerms ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
          
          <div className="glassmorphism-container">
            <div className="content-wrapper">
              <p className="effective-date">Effective Date: July 15, 2025</p>
              
              <p className="content-text">
                Welcome to TradeIT Solutions, a series of Cash Capital Investment Group, LLC ("TradeIT," "we," "our," or "us"). These Terms of Service ("Terms") govern your access to and use of our website, services, and platform, including but not limited to our online trading residency, curriculum content, instructor sessions, assessments, communications, and customized trading plan services (collectively, the "Services").
              </p>

              <AccordionItem 
                title="1. Acceptance of Terms" 
                isOpen={termsItemsOpen[1]} 
                onToggle={() => toggleTermsItem(1)}
              >
                <p className="content-text">
                  By accessing or using any of the Services, you agree to these Terms and acknowledge our Privacy Policy. If you do not agree, you may not use our Services.
                </p>
              </AccordionItem>
              
              <AccordionItem 
                title="2. Eligibility" 
                isOpen={termsItemsOpen[2]} 
                onToggle={() => toggleTermsItem(2)}
              >
                <p className="content-text">
                  You must be at least 13 years of age to use our Services. Users under 18 must have verified parental or legal guardian consent. You are responsible for maintaining the confidentiality of your credentials and activity on the platform.
                </p>
              </AccordionItem>
              
              <AccordionItem 
                title="3. Services Provided" 
                isOpen={termsItemsOpen[3]} 
                onToggle={() => toggleTermsItem(3)}
              >
                <p className="content-text">TradeIT offers:</p>
                <ul className="content-list">
                  <li>A live-instruction, residency-style trading education program</li>
                  <li>Instructor-led learning through scheduled classes</li>
                  <li>Psychological and financial behavior development</li>
                  <li>Custom trading plans tailored to user input and goals</li>
                </ul>
                <p className="content-text">
                  We reserve the right to modify, discontinue, or restrict access to any part of the Services without notice.
                </p>
              </AccordionItem>
              
              <AccordionItem 
                title="4. User Accounts & Security" 
                isOpen={termsItemsOpen[4]} 
                onToggle={() => toggleTermsItem(4)}
              >
                <p className="content-text">
                  You are responsible for all activities under your account. TradeIT is not liable for unauthorized access due to failure to safeguard login credentials. In the event of a data breach or leak, it is your responsibility to update your credentials accordingly.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="5. Proprietary Rights & License" 
                isOpen={termsItemsOpen[5]} 
                onToggle={() => toggleTermsItem(5)}
              >
                <p className="content-text">
                  All platform content, including curriculum, assessments, trading plans, visuals, trademarks, and materials, are owned or licensed by TradeIT and protected under U.S. and international copyright and trademark law. You may not reproduce, distribute, or sell any content without express written consent.
                </p>
                <p className="content-text">
                  We grant you a limited, non-exclusive, non-transferable license to access and use the Services for your personal, non-commercial learning only.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="6. User Conduct & Community Standards" 
                isOpen={termsItemsOpen[6]} 
                onToggle={() => toggleTermsItem(6)}
              >
                <p className="content-text">You agree not to:</p>
                <ul className="content-list">
                  <li>Violate any local, state, national, or international law</li>
                  <li>Interfere with or disrupt platform security</li>
                  <li>Upload harmful code or attempt to reverse-engineer the platform</li>
                  <li>Harass, defame, or solicit users or TradeIT staff</li>
                  <li>Share login credentials or recorded sessions without authorization</li>
                  <li>Use the Services to promote third-party businesses or solicitations</li>
                </ul>
                <p className="content-text">
                  TradeIT reserves the right to remove users who engage in disruptive or abusive behavior.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="7. Payments, Tuition, Refunds & Cancellation" 
                isOpen={termsItemsOpen[7]} 
                onToggle={() => toggleTermsItem(7)}
              >
                <p className="content-text">
                  All tuition and fees are disclosed prior to enrollment. Full payment is required prior to the start of the program unless otherwise agreed in writing. You are eligible for a full refund if you withdraw in writing within seven (7) calendar days of gaining access to the program. After this period, no refunds will be issued. Chargebacks without valid reason may result in permanent suspension.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="8. Licensing and Third-Party Partnerships" 
                isOpen={termsItemsOpen[8]} 
                onToggle={() => toggleTermsItem(8)}
              >
                <p className="content-text">
                  You acknowledge and agree that we may license portions of the platform, including anonymized or structured user data, to vetted financial institutions or business partners aligned with our mission. Personal financial information will only be shared with express user consent. TradeIT may also explore strategic data partnerships and future business acquisition opportunities that require data review, in compliance with GDPR and applicable laws.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="9. Media Release & User-Generated Content" 
                isOpen={termsItemsOpen[9]} 
                onToggle={() => toggleTermsItem(9)}
              >
                <p className="content-text">
                  By participating in the program, you grant TradeIT the right to record, distribute, or use your name, image, testimonials, trade logs, or other content submitted in connection with the Services for promotional, research, or commercial purposes, provided this does not misrepresent your experience.
                </p>
                <p className="content-text">
                  TradeIT is not responsible for opinions expressed by students, mentors, or guests within the community.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="10. Dispute Resolution & Arbitration" 
                isOpen={termsItemsOpen[10]} 
                onToggle={() => toggleTermsItem(10)}
              >
                <p className="content-text">
                  Any dispute arising from this Agreement shall be resolved through binding arbitration in Dallas, Texas, under the rules of the American Arbitration Association. You waive any right to class actions or jury trials to the fullest extent permitted by law.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="11. DMCA Compliance" 
                isOpen={termsItemsOpen[11]} 
                onToggle={() => toggleTermsItem(11)}
              >
                <p className="content-text">
                  If you believe that content hosted on our platform infringes your copyright, you may file a takedown request by contacting support@tradeitsolutions.com. TradeIT complies with all applicable copyright laws.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="12. Enterprise Licensing" 
                isOpen={termsItemsOpen[12]} 
                onToggle={() => toggleTermsItem(12)}
              >
                <p className="content-text">
                  TradeIT may license anonymized or aggregated student data, educational frameworks, and curriculum insights to vetted third-party financial institutions or partners for commercial use, education enhancement, or research purposes.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="13. Disclaimer of Warranties" 
                isOpen={termsItemsOpen[13]} 
                onToggle={() => toggleTermsItem(13)}
              >
                <p className="content-text">
                  We provide educational content only. We are not financial advisors, brokers, or tax professionals. Results may vary and past performance is not indicative of future results. No guarantees of financial success are made.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="14. Limitation of Liability" 
                isOpen={termsItemsOpen[14]} 
                onToggle={() => toggleTermsItem(14)}
              >
                <p className="content-text">
                  To the maximum extent permitted by law, TradeIT shall not be liable for indirect, incidental, or consequential damages, including but not limited to loss of profits, data, or use, even if advised of such possibility.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="15. Contact Us" 
                isOpen={termsItemsOpen[15]} 
                onToggle={() => toggleTermsItem(15)}
              >
                <p className="content-text">
                  Questions? Email us at: legal@tradeitsolutions.com
                </p>
              </AccordionItem>
            </div>
          </div>
        </section>

        {/* Privacy Policy Section */}
        <section className="section" id="privacy">
          <div className="section-header">
            <h2 className="section-title">Privacy Policy</h2>
            <button
              className="accordion-toggle-btn"
              onClick={handleExpandAllPrivacy}
            >
              {expandAllPrivacy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {expandAllPrivacy ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
          
          <div className="glassmorphism-container">
            <div className="content-wrapper">
              <p className="effective-date">Effective Date: July 15, 2025</p>
              
              <AccordionItem 
                title="Introduction" 
                isOpen={privacyItemsOpen['intro']} 
                onToggle={() => togglePrivacyItem('intro')}
              >
                <p className="content-text">
                  TradeIT Solutions, a series of Cash Capital Investment Group, LLC ("TradeIT," "we," "our," or "us") respects your privacy and is committed to protecting it through our compliance with this Privacy Policy. This Privacy Policy describes the types of information we collect, how we use it, who we share it with, and your rights regarding your data. This applies to data collected via our learning management system (LMS), customized trading plan forms, websites, applications, or any other service provided by TradeIT (collectively, the "Services").
                </p>
              </AccordionItem>
              
              <AccordionItem 
                title="1. Data We Collect" 
                isOpen={privacyItemsOpen[1]} 
                onToggle={() => togglePrivacyItem(1)}
              >
                <p className="content-text">
                  We may collect the following categories of personal information from users:
                </p>
                <ul className="content-list">
                  <li><strong>Identity & Contact Data:</strong> Full name, email address, phone number, physical address, and date of birth.</li>
                  <li><strong>Financial Data:</strong> Bank account details, trading activity, investment experience, and financial goals.</li>
                  <li><strong>Social Media & Online Identifiers:</strong> Usernames or handles associated with social media accounts if submitted during trading plan assessments or mentorship applications.</li>
                  <li><strong>Technical Data:</strong> IP address, device ID, browser type, OS, location, and usage data (cookies, pages visited, interactions).</li>
                  <li><strong>Customized Trading Plan Inputs:</strong> User-provided responses related to financial circumstances, goals, and social or emotional trading behavior.</li>
                </ul>
              </AccordionItem>
              
              <AccordionItem 
                title="2. Legal Basis for Processing (EU/EEA)" 
                isOpen={privacyItemsOpen[2]} 
                onToggle={() => togglePrivacyItem(2)}
              >
                <p className="content-text">
                  For users in the European Union or European Economic Area, we process your personal data based on:
                </p>
                <ul className="content-list">
                  <li>Your consent, where applicable;</li>
                  <li>Performance of a contract, including providing educational and mentorship services;</li>
                  <li>Compliance with legal obligations;</li>
                  <li>Our legitimate interests, including business development, research, analytics, marketing, and internal administrative purposes.</li>
                </ul>
              </AccordionItem>
              
              <AccordionItem 
                title="3. How We Use Your Information" 
                isOpen={privacyItemsOpen[3]} 
                onToggle={() => togglePrivacyItem(3)}
              >
                <p className="content-text">
                  We use the data collected to:
                </p>
                <ul className="content-list">
                  <li>Deliver, personalize, and improve our educational programs;</li>
                  <li>Generate customized trading plans;</li>
                  <li>Communicate updates, offers, or news (you may opt out);</li>
                  <li>Ensure platform security and fraud prevention;</li>
                  <li>Analyze user behavior to improve UX and learning outcomes;</li>
                  <li>Conduct performance tracking and optimize mentorship sessions;</li>
                  <li>Facilitate potential licensing or acquisition discussions with third parties.</li>
                </ul>
              </AccordionItem>

              <AccordionItem 
                title="4. Data Sharing" 
                isOpen={privacyItemsOpen[4]} 
                onToggle={() => togglePrivacyItem(4)}
              >
                <p className="content-text">
                  We may share your information with:
                </p>
                <ul className="content-list">
                  <li>Instructors, mentors, and administrative staff within TradeIT;</li>
                  <li>Third-party processors (e.g., LMS platforms, analytics tools, cloud storage providers);</li>
                  <li>Business partners or acquirers in the event of a merger, acquisition, or asset sale;</li>
                  <li>Select financial companies or industry partners for marketing, research, or client targeting (only with your prior consent or opt-in);</li>
                  <li>Legal authorities when required by law or to enforce our Terms of Service.</li>
                </ul>
              </AccordionItem>

              <AccordionItem 
                title="5. Data Transfers" 
                isOpen={privacyItemsOpen[5]} 
                onToggle={() => togglePrivacyItem(5)}
              >
                <p className="content-text">
                  As a US-based company, your data may be stored or processed in the United States. For international users, we take appropriate safeguards to protect personal data in accordance with GDPR, PIPEDA, NDPR, and other applicable laws, including standard contractual clauses.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="6. Retention of Information" 
                isOpen={privacyItemsOpen[6]} 
                onToggle={() => togglePrivacyItem(6)}
              >
                <p className="content-text">
                  We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy, or as required by law. Data that supports performance metrics or platform improvements may be retained in anonymized form indefinitely.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="7. Your Rights" 
                isOpen={privacyItemsOpen[7]} 
                onToggle={() => togglePrivacyItem(7)}
              >
                <p className="content-text">
                  Depending on your jurisdiction, you may have the following rights:
                </p>
                <ul className="content-list">
                  <li>Access your data;</li>
                  <li>Correct or update your data;</li>
                  <li>Withdraw consent at any time where processing is based on consent;</li>
                  <li>Delete or request erasure of your data;</li>
                  <li>Object to or restrict processing;</li>
                  <li>Data portability.</li>
                </ul>
                <p className="content-text">
                  To exercise these rights, please contact us at support@tradeitsolutions.com.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="8. Children's Data and Parental Consent" 
                isOpen={privacyItemsOpen[8]} 
                onToggle={() => togglePrivacyItem(8)}
              >
                <p className="content-text">
                  TradeIT Solutions does not knowingly collect personal information from individuals under the age of 13 (or under the age defined by local law). If we discover we have collected data from a child without verifiable parental consent, we will delete it promptly. Parents or guardians may contact us at support@tradeitsolutions.com to review or request deletion of their child's information.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="9. Security" 
                isOpen={privacyItemsOpen[9]} 
                onToggle={() => togglePrivacyItem(9)}
              >
                <p className="content-text">
                  We implement industry-standard security measures to protect your data, including encryption, secure socket layers (SSL), access controls, and regular audits. However, no system is entirely foolproof. You are responsible for maintaining the confidentiality of any credentials or account access. TradeIT shall not be liable for loss or compromise of data caused by user negligence or circumvention of safeguards.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="10. Data Processing Addendum (DPA)" 
                isOpen={privacyItemsOpen[10]} 
                onToggle={() => togglePrivacyItem(10)}
              >
                <p className="content-text">
                  Where required, we enter into Data Processing Agreements (DPAs) with vendors and partners to ensure appropriate technical and organizational measures are in place for the protection of personal data, particularly for international transfers and third-party services that support the platform.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="11. Nigeria Data Protection Regulation (NDPR) Compliance" 
                isOpen={privacyItemsOpen[11]} 
                onToggle={() => togglePrivacyItem(11)}
              >
                <p className="content-text">
                  For users located in Nigeria, TradeIT Solutions adheres to the Nigeria Data Protection Regulation (NDPR). We process your personal data with your consent and in accordance with NDPR guidelines. You have the right to access, correct, delete, and object to the use of your personal data. If you have NDPR-specific concerns, contact our data protection officer at dpo@tradeitsolutions.com.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="12. Canada – PIPEDA Compliance" 
                isOpen={privacyItemsOpen[12]} 
                onToggle={() => togglePrivacyItem(12)}
              >
                <p className="content-text">
                  If you are located in Canada, your personal data is processed in accordance with the Personal Information Protection and Electronic Documents Act (PIPEDA). You have the right to:
                </p>
                <ul className="content-list">
                  <li>Access your personal information</li>
                  <li>Correct inaccuracies</li>
                  <li>Withdraw consent to marketing communications</li>
                  <li>Request deletion or transfer of your personal data</li>
                </ul>
                <p className="content-text">
                  We will not collect, use, or disclose your information beyond what is necessary to fulfill the intended educational or operational purposes without your explicit consent. If you wish to exercise your rights under Canadian law, contact us at support@tradeitsolutions.com.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="13. Data Retention and Deletion" 
                isOpen={privacyItemsOpen[13]} 
                onToggle={() => togglePrivacyItem(13)}
              >
                <p className="content-text">
                  We retain your personal information for as long as your account is active or as needed to provide services. Upon request, we will delete or anonymize your data unless legal obligations require otherwise.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="14. Legal & Regulatory Updates" 
                isOpen={privacyItemsOpen[14]} 
                onToggle={() => togglePrivacyItem(14)}
              >
                <p className="content-text">
                  We reserve the right to update this policy to comply with changing laws, regulations, or business needs. Continued use of our platform constitutes your acceptance of such updates.
                </p>
              </AccordionItem>

              <AccordionItem 
                title="15. Contact Us" 
                isOpen={privacyItemsOpen[15]} 
                onToggle={() => togglePrivacyItem(15)}
              >
                <p className="content-text">
                  If you have questions or concerns about this Privacy Policy or our data practices, contact us at:
                </p>
                <address className="contact-info">
                  <strong>TradeIT Solutions</strong><br />
                  2911 Turtle Creek Blvd, STE 300<br />
                  Dallas, TX 75219<br />
                  Email: support@tradeitsolutions.com<br />
                  Data Protection Officer: dpo@tradeitsolutions.com
                </address>
              </AccordionItem>
            </div>
          </div>
        </section>

        {/* Quick Actions Section */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Quick Actions</h2>
          </div>
          
          <div className="glassmorphism-container">
            <div className="content-wrapper">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                <div style={{ 
                  padding: '1.5rem', 
                  background: 'rgba(139, 92, 246, 0.1)', 
                  borderRadius: '12px', 
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  textAlign: 'center'
                }}>
                  <h4 style={{ color: '#8b5cf6', marginBottom: '1rem' }}>Contact Legal</h4>
                  <p style={{ color: '#d1d5db', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    Have questions about our terms or privacy practices?
                  </p>
                  <button 
                    style={{
                      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                      border: 'none',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                    onClick={() => window.open('mailto:support@tradeitsolutions.com?subject=Legal Inquiry - Terms and Privacy&body=Hello TradeIT Support,%0D%0A%0D%0AI have a question regarding your terms of service and/or privacy policy:%0D%0A%0D%0A', '_blank')}
                  >
                    Contact Us
                  </button>
                </div>
                
                <div style={{ 
                  padding: '1.5rem', 
                  background: 'rgba(16, 185, 129, 0.1)', 
                  borderRadius: '12px', 
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                  textAlign: 'center'
                }}>
                  <h4 style={{ color: '#10b981', marginBottom: '1rem' }}>Data Rights</h4>
                  <p style={{ color: '#d1d5db', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    Exercise your data protection rights (GDPR, CCPA, etc.)
                  </p>
                  <button 
                    style={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      border: 'none',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                    onClick={() => window.open('mailto:dpo@tradeitsolutions.com', '_blank')}
                  >
                    Manage Data
                  </button>
                </div>
              </div>
              
              <div style={{ 
                marginTop: '3rem', 
                padding: '2rem', 
                background: 'rgba(255, 255, 255, 0.02)', 
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                <h4 style={{ color: '#f3f4f6', marginBottom: '1rem', textAlign: 'center' }}>
                  Last Updated
                </h4>
                <p style={{ color: '#9ca3af', textAlign: 'center', fontSize: '0.9rem' }}>
                  These terms and privacy policy were last updated on <strong>July 15, 2025</strong>. 
                  We may update our terms from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row justify-center gap-4 mt-8">
          <button
            onClick={handleBack}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={handleContinue}
            className="px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center justify-center"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            I Agree & Sign Up
          </button>
        </div>

        {/* Footer spacer */}
        <div className="footer-spacer"></div>
      </div>
    </div>
  )
}

export default TermsConditionsPage