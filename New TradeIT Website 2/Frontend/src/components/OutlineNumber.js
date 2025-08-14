import React from 'react';
import PropTypes from 'prop-types';

const OutlineNumber = ({ 
  number, 
  width = 220, 
  height = 280, 
  strokeWidth = 2,
  gradientStart = "#9d6ad6", 
  gradientEnd = "#5d7fff",
  className = '',
  style = {}
}) => {
  const id = `outline-gradient-${number}`;
  
  // Convert number to string to handle it
  const numberStr = number.toString();
  
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 220 280" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      <defs>
        <linearGradient 
          id={id} 
          x1="0%" 
          y1="0%" 
          x2="100%" 
          y2="100%"
        >
          <stop offset="0%" stopColor={gradientStart} />
          <stop offset="100%" stopColor={gradientEnd} />
        </linearGradient>
      </defs>
      
      {numberStr === "1" && (
        <path 
          d="M134 22V258" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round"
        />
      )}
      
      {numberStr === "2" && (
        <path 
          d="M30 130C30 82.4741 78.4741 30 130 30C181.526 30 190 82.4741 190 130C190 177.526 141.526 180 90 180L190 250H30" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "3" && (
        <path 
          d="M30 60C60 30 120 20 150 40C180 60 180 100 150 120C180 140 180 180 150 200C120 220 60 210 30 180" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "4" && (
        <>
          <path 
            d="M160 180V30L50 180H190" 
            stroke={`url(#${id})`} 
            strokeWidth={strokeWidth} 
            strokeLinecap="round" 
            strokeLinejoin="round"
            fill="none"
          />
          <path 
            d="M160 180V250" 
            stroke={`url(#${id})`} 
            strokeWidth={strokeWidth} 
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      
      {numberStr === "5" && (
        <path 
          d="M170 50H60V130C90 110 170 110 170 170C170 230 90 230 60 200" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "6" && (
        <path 
          d="M160 70C120 20 60 60 40 120C20 180 60 240 120 240C180 240 180 180 120 180C60 180 60 240 120 240" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "7" && (
        <path 
          d="M40 40H180L100 250" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "8" && (
        <path 
          d="M110 30C60 30 40 80 75 110C40 140 60 190 110 190C160 190 180 140 145 110C180 80 160 30 110 30Z" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "9" && (
        <path 
          d="M60 210C100 260 160 220 180 160C200 100 160 40 100 40C40 40 40 100 100 100C160 100 160 40 100 40" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          strokeLinecap="round" 
          strokeLinejoin="round"
          fill="none"
        />
      )}
      
      {numberStr === "0" && (
        <ellipse 
          cx="110" 
          cy="140" 
          rx="70" 
          ry="100" 
          stroke={`url(#${id})`} 
          strokeWidth={strokeWidth} 
          fill="none"
        />
      )}
    </svg>
  );
};

OutlineNumber.propTypes = {
  number: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  width: PropTypes.number,
  height: PropTypes.number,
  strokeWidth: PropTypes.number,
  gradientStart: PropTypes.string,
  gradientEnd: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object
};

export default OutlineNumber;