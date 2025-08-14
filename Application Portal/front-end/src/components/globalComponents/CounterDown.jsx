import { useState, useEffect } from "react";
import "./VideoRecorder.css";
import beep from "../../assets/audios/beep.mp3";

export default function CounterDown({ onFinishCounting, isCountingDown }) {
  const [countdownNumber, setCountdownNumber] = useState(3);

  function play() {
    new Audio(beep).play();
  }

  useEffect(() => {
    if (countdownNumber <= 1) return;
    play();

    const id = setInterval(() => {
      // Using a callback inside avoids the re-render of
      // the component and mount another callback, potencially making a memory leak
      setCountdownNumber((prev) => {
        // takes the previous countdown number and decrements it
        if (prev <= 1) {
          // If countdown reaches 1, stop the countdown
          // and trigger the finish callback (it starts recording)
          clearInterval(id);
          onFinishCounting();
          return 1;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isCountingDown, onFinishCounting]);

  return (
    <div className="countdown-overlay">
      <div
        key={countdownNumber}
        className={`countdown-number gradient-text ${
          countdownNumber === 1 && "stop-fadeout"
        }`}
      >
        {countdownNumber}
      </div>
    </div>
  );
}
