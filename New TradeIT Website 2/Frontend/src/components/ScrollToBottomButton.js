import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { Fab, Zoom } from '@mui/material';
import './ScrollToBottomButton.css';

const ScrollToBottomButton = ({ showApplyText = false }) => {
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );

    observer.observe(footer);
    observerRef.current = observer;

    return () => {
      if (observerRef.current && footer) {
        observerRef.current.unobserve(footer);
      }
    };
  }, []);

  const scrollToFooter = () => {
    const footer = document.querySelector('footer');
    if (footer) {
      footer.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  return (
    <Zoom in={!isFooterVisible}>
      <div className="scroll-to-bottom-wrapper">
        {showApplyText && <div className="apply-text-straight">Apply Below!</div>}
        <Fab
          className="scroll-to-bottom-btn"
          onClick={scrollToFooter}
          aria-label="scroll to footer"
        >
          <KeyboardArrowDownIcon />
        </Fab>
      </div>
    </Zoom>
  );
};

ScrollToBottomButton.propTypes = {
  showApplyText: PropTypes.bool,
};

export default ScrollToBottomButton;
