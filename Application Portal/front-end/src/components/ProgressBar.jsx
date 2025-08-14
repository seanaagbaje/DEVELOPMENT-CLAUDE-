import React, { useState, useEffect } from "react";
import PropTypes from 'prop-types';

const ProgressBar = ({ 
  progress = 0, 
  showPercent = true, 
  animated = true,
  color = "blue",
  size = "medium",
  label = "",
  showSteps = false,
  steps = [],
  className = "",
  onComplete = null,
  striped = false,
  glowing = false
}) => {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  // Animate progress changes
  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setDisplayProgress(progress);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setDisplayProgress(progress);
    }
  }, [progress, animated]);

  // Handle completion
  useEffect(() => {
    if (progress >= 100 && !isComplete) {
      setIsComplete(true);
      if (onComplete) {
        setTimeout(() => onComplete(), 500);
      }
    } else if (progress < 100) {
      setIsComplete(false);
    }
  }, [progress, isComplete, onComplete]);

  // Color variants
  const colorClasses = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    purple: "bg-purple-600",
    red: "bg-red-600",
    yellow: "bg-yellow-500",
    indigo: "bg-indigo-600",
    pink: "bg-pink-600",
    teal: "bg-teal-600"
  };

  const glowClasses = {
    blue: "shadow-lg shadow-blue-500/50",
    green: "shadow-lg shadow-green-500/50",
    purple: "shadow-lg shadow-purple-500/50",
    red: "shadow-lg shadow-red-500/50",
    yellow: "shadow-lg shadow-yellow-500/50",
    indigo: "shadow-lg shadow-indigo-500/50",
    pink: "shadow-lg shadow-pink-500/50",
    teal: "shadow-lg shadow-teal-500/50"
  };

  // Size variants
  const sizeClasses = {
    small: "h-1.5",
    medium: "h-2.5",
    large: "h-4"
  };

  const textSizeClasses = {
    small: "text-xs",
    medium: "text-xs",
    large: "text-sm"
  };

  // Calculate percentage text position
  const getPercentPosition = () => {
    if (displayProgress < 8) return { left: '8px' };
    if (displayProgress > 92) return { right: '8px' };
    return { left: `calc(${displayProgress}% - 16px)` };
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Label */}
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-300">{label}</span>
          {showPercent && (
            <span className={`${textSizeClasses[size]} font-semibold text-gray-300`}>
              {Math.round(displayProgress)}%
            </span>
          )}
        </div>
      )}

      {/* Progress bar container */}
      <div className={`w-full bg-gray-700 rounded-full ${sizeClasses[size]} mb-4 relative overflow-hidden`}>
        {/* Background stripes */}
        {striped && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent bg-[length:20px_100%] animate-pulse" />
        )}

        {/* Progress bar */}
        <div
          className={`
            ${colorClasses[color]} 
            ${sizeClasses[size]} 
            rounded-full 
            transition-all 
            duration-500 
            ease-out
            relative
            overflow-hidden
            ${glowing ? glowClasses[color] : ''}
            ${isComplete ? 'animate-pulse' : ''}
          `}
          style={{ width: `${Math.min(displayProgress, 100)}%` }}
        >
          {/* Animated shine effect */}
          {animated && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 animate-[shine_2s_ease-in-out_infinite]" />
          )}

          {/* Striped pattern overlay */}
          {striped && (
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.1)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.1)_75%)] bg-[length:8px_8px] animate-[stripe_1s_linear_infinite]" />
          )}
        </div>

        {/* Percentage text overlay (when no label) */}
        {showPercent && !label && (
          <span
            className={`
              absolute 
              text-white 
              ${textSizeClasses[size]} 
              font-semibold 
              transition-all 
              duration-300
              pointer-events-none
              drop-shadow-sm
            `}
            style={{
              ...getPercentPosition(),
              top: size === 'large' ? '50%' : '120%',
              transform: size === 'large' ? 'translateY(-50%)' : 'none',
              minWidth: '32px',
              textAlign: 'center',
            }}
          >
            {Math.round(displayProgress)}%
          </span>
        )}

        {/* Completion checkmark */}
        {isComplete && size === 'large' && (
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
            <svg className="w-4 h-4 text-white animate-bounce" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      {/* Steps indicator */}
      {showSteps && steps.length > 0 && (
        <div className="flex justify-between text-xs text-gray-400 mt-2">
          {steps.map((step, index) => {
            const stepProgress = (index + 1) * (100 / steps.length);
            const isStepComplete = displayProgress >= stepProgress;
            const isCurrentStep = displayProgress >= (index * (100 / steps.length)) && displayProgress < stepProgress;
            
            return (
              <div 
                key={index} 
                className={`
                  flex flex-col items-center transition-all duration-300
                  ${isStepComplete ? 'text-green-400' : isCurrentStep ? `text-${color}-400` : 'text-gray-500'}
                `}
              >
                <div 
                  className={`
                    w-3 h-3 rounded-full border-2 mb-1 transition-all duration-300
                    ${isStepComplete 
                      ? 'bg-green-400 border-green-400' 
                      : isCurrentStep 
                        ? `border-${color}-400 bg-${color}-400/20` 
                        : 'border-gray-500'
                    }
                  `}
                >
                  {isStepComplete && (
                    <svg className="w-2 h-2 text-white m-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span className="text-center max-w-16 leading-tight">{step}</span>
              </div>
            );
          })}
        </div>
      )}

      <style jsx>{`
        @keyframes shine {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(300%) skewX(-12deg); }
        }
        
        @keyframes stripe {
          0% { background-position: 0 0; }
          100% { background-position: 8px 0; }
        }
      `}</style>
    </div>
  );
};

ProgressBar.propTypes = {
  progress: PropTypes.number,
  showPercent: PropTypes.bool,
  animated: PropTypes.bool,
  color: PropTypes.oneOf(['blue', 'green', 'purple', 'red', 'yellow', 'indigo', 'pink', 'teal']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  label: PropTypes.string,
  showSteps: PropTypes.bool,
  steps: PropTypes.arrayOf(PropTypes.string),
  className: PropTypes.string,
  onComplete: PropTypes.func,
  striped: PropTypes.bool,
  glowing: PropTypes.bool
};

export default ProgressBar;