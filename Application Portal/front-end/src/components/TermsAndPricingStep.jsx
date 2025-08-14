"use client"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react"
import ProgressBar from "./ProgressBar"
import PropTypes from 'prop-types'

// Accordion Item Component
const AccordionItem = ({ title, children, isOpen = false, onToggle }) => {
  const [open, setOpen] = useState(false)

  const isControlled = isOpen !== null
  const visible = isControlled ? isOpen : open

  const handleClick = () => {
    if (isControlled && onToggle) {
      onToggle()
    } else if (!isControlled) {
      setOpen(!open)
    }
  }

  return (
    <div className="border-t border-white/10 pt-2 mb-3">
      <button
        className="w-full flex justify-between items-center text-left text-indigo-400 hover:text-indigo-300 transition-colors py-1"
        onClick={handleClick}
      >
        <span className="text-sm font-medium">{title}</span>
        <span className="flex-shrink-0 ml-2">
          {visible ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>
      {visible && (
        <div className="mt-2 pl-1 text-gray-300 text-xs leading-relaxed animate-in slide-in-from-top-1 duration-200">
          {children}
        </div>
      )}
    </div>
  )
}

AccordionItem.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  isOpen: PropTypes.bool,
  onToggle: PropTypes.func,
}

AccordionItem.defaultProps = {
  isOpen: false,
  onToggle: null,
}

const TermsAndPricingStep = () => {
  const navigate = useNavigate()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [planError, setPlanError] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [expandAllTerms, setExpandAllTerms] = useState(false)
const [termsItemsOpen, setTermsItemsOpen] = useState({
  1: false, 2: false, 3: false, 4: false, 5: false,
  6: false, 7: false, 8: false, 9: false, 10: false,
  11: false, 12: false, 13: false, 14: false, 15: false
});

  const handleNext = () => {
    if (!selectedPlan) {
      setPlanError(true)
      return
    }
    setPlanError(false)
    navigate("/auth", { state: { fromPricing: true, selectedPlan } })
  }

  const handlePrev = () => {
    navigate("/onboarding/personal-info/8")
  }

  const toggleTermsItem = (index) => {
    setTermsItemsOpen(prev => ({
      ...prev,
      [index]: !prev[index]
    }))
  }

  const handleExpandAllTerms = () => {
    const newState = !expandAllTerms
    setExpandAllTerms(newState)
    
    const newTermsState = {}
    for (let i = 1; i <= 6; i++) {
      newTermsState[i] = newState
    }
    setTermsItemsOpen(newTermsState)
  }

  const handlePlanSelection = (planType) => {
    setSelectedPlan(planType)
    setPlanError(false)
  }

  const toggleTermsVisibility = () => {
    setShowTerms(prev => !prev)
    if (showTerms) {
      // Reset all terms when hiding
      setExpandAllTerms(false)
      setTermsItemsOpen({})
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#101019] flex flex-col">
      {/* Progress bar */}
      <div className="flex-shrink-0">
        <ProgressBar progress={75} showPercent={true} />
      </div>
      
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[1136px] mx-auto px-4 py-4">
          {/* Top nav Back */}
          <div className="flex items-center gap-3 text-white mb-6">
            <button
              onClick={handlePrev}
              className="rounded-full border border-white/20 hover:bg-white/10 p-1 md:p-2 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 md:h-5 md:w-5" />
            </button>
            <span className="text-sm">Step 3 of 4</span>
          </div>

          {/* Main Content Card */}
          <div className="bg-black/70 rounded-2xl md:rounded-3xl border border-indigo-500/50 backdrop-blur-2xl p-3 md:p-4 mb-4">
            
            {/* Program Overview */}
            <div className="rounded-xl md:rounded-2xl border border-gray-600 p-3 md:p-4 mb-4">
              <div className="max-w-[900px] mx-auto">
                <h2 className="text-lg md:text-2xl font-normal text-white text-center mb-3">
                  Program Overview
                </h2>
                <p className="text-white text-xs md:text-sm font-normal leading-5 md:leading-6 text-center">
                  Welcome to TradeIT Solutions, a comprehensive trading education platform offering live-instruction, 
                  residency-style programs, instructor-led learning, and custom trading plans tailored to your goals.
                </p>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="rounded-xl md:rounded-2xl border border-gray-600 p-3 md:p-4 mb-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg md:text-2xl font-normal text-white">
                  Terms & Conditions
                </h2>
                <div className="flex gap-2">
                  {showTerms && (
                    <button
                      onClick={handleExpandAllTerms}
                      className="text-xs px-2 py-1 border border-indigo-400/20 rounded text-indigo-400 hover:text-indigo-300"
                    >
                      {expandAllTerms ? 'Collapse' : 'Expand'}
                    </button>
                  )}
                  <button
                    onClick={toggleTermsVisibility}
                    className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                  >
                    {showTerms ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {showTerms && (
  <div className="bg-gray-950 rounded-xl border border-gray-600 p-3 md:p-4 max-h-[25vh] overflow-y-auto">
    <div className="text-white text-xs md:text-sm">
      <p className="text-gray-400 italic mb-3 p-2 bg-indigo-500/10 border-l-2 border-indigo-500 rounded text-xs">
        Effective Date: July 15, 2025
      </p>
      <p className="mb-3 text-gray-300 text-xs leading-tight">
        Welcome to TradeIT Solutions, a series of Cash Capital Investment Group, LLC. These Terms govern your access to and use of our website, services, and platform, including our online trading residency, curriculum content, instructor sessions, assessments, communications, and customized trading plan services.
      </p>
      
      <AccordionItem
        title="1. Acceptance of Terms"
        isOpen={termsItemsOpen[1]}
        onToggle={() => toggleTermsItem(1)}
      >
        <p className="text-xs">
          By accessing or using any of the Services, you agree to these Terms and acknowledge our Privacy Policy. If you do not agree, you may not use our Services.
        </p>
      </AccordionItem>

      <AccordionItem
        title="2. Eligibility"
        isOpen={termsItemsOpen[2]}
        onToggle={() => toggleTermsItem(2)}
      >
        <p className="text-xs">
          You must be at least 13 years of age to use our Services. Users under 18 must have verified parental or legal guardian consent. You are responsible for maintaining the confidentiality of your credentials and activity on the platform.
        </p>
      </AccordionItem>

      <AccordionItem
        title="3. Services Provided"
        isOpen={termsItemsOpen[3]}
        onToggle={() => toggleTermsItem(3)}
      >
        <div className="text-xs">
          <p className="mb-2">TradeIT offers:</p>
          <ul className="list-disc ml-4 space-y-1 mb-2">
            <li>A live-instruction, residency-style trading education program</li>
            <li>Instructor-led learning through scheduled classes</li>
            <li>Psychological and financial behavior development</li>
            <li>Custom trading plans tailored to user input and goals</li>
          </ul>
          <p>We reserve the right to modify, discontinue, or restrict access to any part of the Services without notice.</p>
        </div>
      </AccordionItem>

      <AccordionItem
        title="4. User Accounts & Security"
        isOpen={termsItemsOpen[4]}
        onToggle={() => toggleTermsItem(4)}
      >
        <p className="text-xs">
          You are responsible for all activities under your account. TradeIT is not liable for unauthorized access due to failure to safeguard login credentials. In the event of a data breach or leak, it is your responsibility to update your credentials accordingly.
        </p>
      </AccordionItem>

      <AccordionItem
        title="5. Proprietary Rights & License"
        isOpen={termsItemsOpen[5]}
        onToggle={() => toggleTermsItem(5)}
      >
        <div className="text-xs">
          <p className="mb-2">
            All platform content, including curriculum, assessments, trading plans, visuals, trademarks, and materials, are owned or licensed by TradeIT and protected under U.S. and international copyright and trademark law. You may not reproduce, distribute, or sell any content without express written consent.
          </p>
          <p>
            We grant you a limited, non-exclusive, non-transferable license to access and use the Services for your personal, non-commercial learning only.
          </p>
        </div>
      </AccordionItem>

      <AccordionItem
        title="6. User Conduct & Community Standards"
        isOpen={termsItemsOpen[6]}
        onToggle={() => toggleTermsItem(6)}
      >
        <div className="text-xs">
          <p className="mb-2">You agree not to:</p>
          <ul className="list-disc ml-4 space-y-1 mb-2">
            <li>Violate any local, state, national, or international law</li>
            <li>Interfere with or disrupt platform security</li>
            <li>Upload harmful code or attempt to reverse-engineer the platform</li>
            <li>Harass, defame, or solicit users or TradeIT staff</li>
            <li>Share login credentials or recorded sessions without authorization</li>
            <li>Use the Services to promote third-party businesses or solicitations</li>
          </ul>
          <p>TradeIT reserves the right to remove users who engage in disruptive or abusive behavior.</p>
        </div>
      </AccordionItem>

      <AccordionItem
        title="7. Payments, Tuition, Refunds & Cancellation"
        isOpen={termsItemsOpen[7]}
        onToggle={() => toggleTermsItem(7)}
      >
        <p className="text-xs">
          All tuition and fees are disclosed prior to enrollment. Full payment is required prior to the start of the program unless otherwise agreed in writing. You are eligible for a full refund if you withdraw in writing within seven (7) calendar days of gaining access to the program. After this period, no refunds will be issued. Chargebacks without valid reason may result in permanent suspension.
        </p>
      </AccordionItem>

      <AccordionItem
        title="8. Licensing and Third-Party Partnerships"
        isOpen={termsItemsOpen[8]}
        onToggle={() => toggleTermsItem(8)}
      >
        <p className="text-xs">
          You acknowledge and agree that we may license portions of the platform, including anonymized or structured user data, to vetted financial institutions or business partners aligned with our mission. Personal financial information will only be shared with express user consent. TradeIT may also explore strategic data partnerships and future business acquisition opportunities that require data review, in compliance with GDPR and applicable laws.
        </p>
      </AccordionItem>

      <AccordionItem
        title="9. Media Release & User-Generated Content"
        isOpen={termsItemsOpen[9]}
        onToggle={() => toggleTermsItem(9)}
      >
        <div className="text-xs">
          <p className="mb-2">
            By participating in the program, you grant TradeIT the right to record, distribute, or use your name, image, testimonials, trade logs, or other content submitted in connection with the Services for promotional, research, or commercial purposes, provided this does not misrepresent your experience.
          </p>
          <p>
            TradeIT is not responsible for opinions expressed by students, mentors, or guests within the community.
          </p>
        </div>
      </AccordionItem>

      <AccordionItem
        title="10. Dispute Resolution & Arbitration"
        isOpen={termsItemsOpen[10]}
        onToggle={() => toggleTermsItem(10)}
      >
        <p className="text-xs">
          Any dispute arising from this Agreement shall be resolved through binding arbitration in Dallas, Texas, under the rules of the American Arbitration Association. You waive any right to class actions or jury trials to the fullest extent permitted by law.
        </p>
      </AccordionItem>

      <AccordionItem
        title="11. DMCA Compliance"
        isOpen={termsItemsOpen[11]}
        onToggle={() => toggleTermsItem(11)}
      >
        <p className="text-xs">
          If you believe that content hosted on our platform infringes your copyright, you may file a takedown request by contacting support@tradeitsolutions.com. TradeIT complies with all applicable copyright laws.
        </p>
      </AccordionItem>

      <AccordionItem
        title="12. Enterprise Licensing"
        isOpen={termsItemsOpen[12]}
        onToggle={() => toggleTermsItem(12)}
      >
        <p className="text-xs">
          TradeIT may license anonymized or aggregated student data, educational frameworks, and curriculum insights to vetted third-party financial institutions or partners for commercial use, education enhancement, or research purposes.
        </p>
      </AccordionItem>

      <AccordionItem
        title="13. Disclaimer of Warranties"
        isOpen={termsItemsOpen[13]}
        onToggle={() => toggleTermsItem(13)}
      >
        <p className="text-xs">
          We provide educational content only. We are not financial advisors, brokers, or tax professionals. Results may vary and past performance is not indicative of future results. No guarantees of financial success are made.
        </p>
      </AccordionItem>

      <AccordionItem
        title="14. Limitation of Liability"
        isOpen={termsItemsOpen[14]}
        onToggle={() => toggleTermsItem(14)}
      >
        <p className="text-xs">
          To the maximum extent permitted by law, TradeIT shall not be liable for indirect, incidental, or consequential damages, including but not limited to loss of profits, data, or use, even if advised of such possibility.
        </p>
      </AccordionItem>

      <AccordionItem
        title="15. Contact Us"
        isOpen={termsItemsOpen[15]}
        onToggle={() => toggleTermsItem(15)}
      >
        <p className="text-xs">
          Questions? Email us at: <strong>legal@tradeitsolutions.com</strong>
        </p>
      </AccordionItem>
    </div>
  </div>
)}
            </div>

            {/* Pricing - More Compact */}
            <div className="rounded-xl md:rounded-2xl border border-gray-600 p-3 md:p-4">
              <h2 className="text-lg md:text-2xl font-normal text-white text-center mb-4">
                Choose Your Payment Option
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-3xl mx-auto">
                {/* One-Time Payment */}
                <div className={`bg-gray-950 rounded-xl border-2 transition-all duration-300 p-4 ${
                  selectedPlan === "onetime" ? "border-indigo-500 shadow-lg shadow-indigo-500/20" : "border-gray-600"
                }`}>
                  <div className="text-center mb-4">
                   <div className="mx-auto mb-2 rounded-full border border-green-400 inline-flex items-center justify-center px-3 py-1">
                    <span className="text-green-400 text-xs font-medium whitespace-nowrap">One-Time</span>
                   </div>

                    <div className="mb-2">
                      <span className="text-white text-3xl md:text-4xl font-bold">$1,200</span>
                      <p className="text-gray-400 text-xs mt-1">Complete payment upfront</p>
                    </div>
                  </div>
                  
                  <div className="text-white text-xs space-y-2 mb-4">
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      <span>Full access to all materials</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      <span>Live sessions & mentorship</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      <span>Community access</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      <span className="text-green-400 font-medium">Save $400 total</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-center">
                    <button
                      onClick={() => handlePlanSelection("onetime")}
                      className={`w-6 h-6 rounded-full border-2 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-950 ${
                        selectedPlan === "onetime" 
                          ? "border-indigo-500 bg-indigo-500" 
                          : "border-gray-600 bg-gray-800 hover:border-indigo-400"
                      }`}
                      aria-label="Select one-time payment plan"
                    >
                      {selectedPlan === "onetime" && (
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Payment Plan */}
                <div className={`bg-gray-950 rounded-xl border-2 transition-all duration-300 p-4 ${
                  selectedPlan === "plan" ? "border-indigo-500 shadow-lg shadow-indigo-500/20" : "border-gray-600"
                }`}>
                  <div className="text-center mb-4">
                    <div className="mx-auto mb-2 rounded-full border border-indigo-400 inline-flex items-center justify-center px-3 py-1">
                      <span className="text-indigo-400 text-xs font-medium whitespace-nowrap">installments</span>
                    </div>

                    
                    <div className="mb-2">
                      <span className="text-white text-2xl md:text-3xl font-bold">$800</span>
                      <span className="text-gray-400 text-sm"> + $200/week</span>
                      <p className="text-gray-400 text-xs mt-1">Starting after week 4</p>
                    </div>
                  </div>
                  
                  <div className="text-white text-xs space-y-2 mb-4">
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></div>
                      <span>$800 due at signup</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></div>
                      <span>$200/week starting week 5</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></div>
                      <span>Full access to materials</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></div>
                      <span>Flexible payment structure</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-center">
                    <button
                      onClick={() => handlePlanSelection("plan")}
                      className={`w-6 h-6 rounded-full border-2 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-950 ${
                        selectedPlan === "plan" 
                          ? "border-indigo-500 bg-indigo-500" 
                          : "border-gray-600 bg-gray-800 hover:border-indigo-400"
                      }`}
                      aria-label="Select payment plan"
                    >
                      {selectedPlan === "plan" && (
                        <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {planError && (
            <p className="text-red-400 text-center mb-3 text-sm">
              Please select a payment option to continue
            </p>
          )}

          {/* Start Application Button */}
          <button
            onClick={handleNext}
            disabled={!selectedPlan}
            className={`w-full h-12 md:h-14 px-8 py-2.5 rounded-xl text-base md:text-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-gray-900 ${
              selectedPlan 
                ? 'bg-indigo-500 hover:bg-indigo-600 text-white transform hover:scale-[1.02]' 
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {selectedPlan ? 'Continue to Sign Up' : 'Select a Payment Option'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default TermsAndPricingStep