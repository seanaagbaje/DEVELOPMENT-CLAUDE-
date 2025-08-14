// src/components/AutoVideo.jsx
import PropTypes from "prop-types";
import { useRef, useEffect, useState } from "react";

export default function AutoVideo({
  src,
  className = "",
  loop = true,
  onEnded,
  controls = false,
  ...rest
}) {
  const vidRef = useRef(null);
  const [playAttempted, setPlayAttempted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Handle video ended event
  useEffect(() => {
    if (loop) return;
    const videoEl = vidRef.current;
    if (!videoEl) return;

    const handleEnded = () => {
      if (typeof onEnded === "function") onEnded();
    };

    videoEl.addEventListener("ended", handleEnded);
    return () => videoEl.removeEventListener("ended", handleEnded);
  }, [loop, onEnded]);

  // Aggressive autoplay handling
  useEffect(() => {
    const videoEl = vidRef.current;
    if (!videoEl || playAttempted) return;

    const attemptPlay = async () => {
      try {
        setPlayAttempted(true);
        
        // Force remove any controls that might have appeared
        videoEl.controls = false;
        videoEl.removeAttribute('controls');
        
        // Ensure video is loaded
        if (videoEl.readyState < 3) {
          await new Promise((resolve) => {
            const handleCanPlay = () => {
              videoEl.removeEventListener('canplay', handleCanPlay);
              resolve();
            };
            videoEl.addEventListener('canplay', handleCanPlay);
          });
        }

        // Force play
        const playPromise = videoEl.play();
        if (playPromise !== undefined) {
          await playPromise;
          setIsPlaying(true);
          console.log('Video autoplay successful');
        }
      } catch (error) {
        console.warn('Autoplay failed, will retry on user interaction:', error);
        
        // Fallback: Try to play on any user interaction
        const forcePlayOnInteraction = async () => {
          try {
            await videoEl.play();
            setIsPlaying(true);
            // Remove listeners after successful play
            document.removeEventListener('touchstart', forcePlayOnInteraction);
            document.removeEventListener('click', forcePlayOnInteraction);
            document.removeEventListener('scroll', forcePlayOnInteraction);
            document.removeEventListener('touchend', forcePlayOnInteraction);
          } catch (retryError) {
            console.error('Retry play failed:', retryError);
          }
        };

        // Listen for any user interaction
        document.addEventListener('touchstart', forcePlayOnInteraction, { once: true });
        document.addEventListener('click', forcePlayOnInteraction, { once: true });
        document.addEventListener('scroll', forcePlayOnInteraction, { once: true });
        document.addEventListener('touchend', forcePlayOnInteraction, { once: true });
      }
    };

    // Try to play immediately
    attemptPlay();

    // Also try when the component becomes visible
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isPlaying) {
            attemptPlay();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(videoEl);

    return () => {
      observer.disconnect();
    };
  }, [playAttempted, isPlaying]);

  // Monitor play state and force remove controls
  useEffect(() => {
    const videoEl = vidRef.current;
    if (!videoEl) return;

    const handlePlay = () => {
      setIsPlaying(true);
      // Force remove controls when playing
      videoEl.controls = false;
      videoEl.removeAttribute('controls');
    };
    
    const handlePause = () => setIsPlaying(false);
    
    const handleStalled = () => {
      // If video stalls, try to resume
      setTimeout(() => {
        if (videoEl.paused) {
          videoEl.play().catch(console.warn);
        }
      }, 100);
    };

    const forceRemoveControls = () => {
      videoEl.controls = false;
      videoEl.removeAttribute('controls');
    };

    videoEl.addEventListener('play', handlePlay);
    videoEl.addEventListener('pause', handlePause);
    videoEl.addEventListener('stalled', handleStalled);
    videoEl.addEventListener('waiting', handleStalled);
    videoEl.addEventListener('loadstart', forceRemoveControls);
    videoEl.addEventListener('loadedmetadata', forceRemoveControls);
    videoEl.addEventListener('canplay', forceRemoveControls);

    // Force remove controls periodically
    const controlInterval = setInterval(forceRemoveControls, 100);

    return () => {
      videoEl.removeEventListener('play', handlePlay);
      videoEl.removeEventListener('pause', handlePause);
      videoEl.removeEventListener('stalled', handleStalled);
      videoEl.removeEventListener('waiting', handleStalled);
      videoEl.removeEventListener('loadstart', forceRemoveControls);
      videoEl.removeEventListener('loadedmetadata', forceRemoveControls);
      videoEl.removeEventListener('canplay', forceRemoveControls);
      clearInterval(controlInterval);
    };
  }, []);

  return (
    <video
      ref={vidRef}
      src={src}
      className={className}
      autoPlay
      muted
      playsInline
      loop={loop}
      preload="auto"
      disablePictureInPicture
      controlsList="nodownload nofullscreen noremoteplaybook"
      controls={false}
      webkit-playsinline="true"
      x5-playsinline="true"
      x5-video-player-type="h5"
      x5-video-player-fullscreen="false"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        pointerEvents: 'none', // Prevent any interaction
        ...rest.style
      }}
      onLoadedData={() => {
        const videoEl = vidRef.current;
        if (videoEl) {
          videoEl.controls = false;
          videoEl.removeAttribute('controls');
          if (!isPlaying) {
            videoEl.play().catch(console.warn);
          }
        }
      }}
      onCanPlay={() => {
        const videoEl = vidRef.current;
        if (videoEl) {
          videoEl.controls = false;
          videoEl.removeAttribute('controls');
          if (!isPlaying) {
            videoEl.play().catch(console.warn);
          }
        }
      }}
      onContextMenu={(e) => e.preventDefault()} // Disable right-click menu
      {...rest}
    />
  );
}

AutoVideo.propTypes = {
  src: PropTypes.string.isRequired,
  className: PropTypes.string,
  loop: PropTypes.bool,
  onEnded: PropTypes.func,
  controls: PropTypes.bool,
};