// src/components/globalComponents/VideoRecorder.js

import React, { useState, useRef, useEffect } from "react";
import {
  Video,
  Play,
  StopCircle,
  Pause,
  X,
  RotateCcw,
  Upload,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../contexts/AuthContext";
import { uploadApplicationVideo } from "../../services/api"; // Import the correct API
import CounterDown from "./CounterDown";

const VideoRecorder = ({
  questionId,
  applicationId,
  value,
  onChange,
  hasError,
}) => {
  const [status, setStatus] = useState("idle"); // 'idle', 'recording', 'paused', 'stopped', 'uploading'
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0); // For visual feedback
  const [isCountingDown, setIsCountingDown] = useState(false);

  const { token } = useAuth();
  const videoRef = useRef(null);
  const previewVideoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const MAX_RECORDING_TIME = 60;

  // --- Utility Functions ---

  const formatTime = (timeInSeconds) => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0 || !isFinite(timeInSeconds)) {
      return "00:00";
    }
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  const cleanupStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const cleanupRecorder = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current = null;
    }
    chunksRef.current = [];
  };

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setRecordingTime((prev) => {
        if (prev >= MAX_RECORDING_TIME) {
          handleStop();
          return MAX_RECORDING_TIME;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // --- Core Handlers ---

  const handleStart = async () => {
    if (status !== "idle") return;

    setRecordedVideo(null);
    onChange("");
    setRecordingTime(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const videoUrl = URL.createObjectURL(blob);
        setRecordedVideo(videoUrl);

        const reader = new FileReader();
        reader.onloadend = () => onChange(reader.result);
        reader.readAsDataURL(blob);

        cleanupStream();
        cleanupRecorder();
        setStatus("stopped");
      };

      recorder.start();
      setStatus("recording");
      setIsCountingDown(false);
      startTimer();
    } catch (err) {
      toast.error("Camera/Mic access denied. Please check permissions.");
      console.error("Media device error:", err);
      setStatus("idle");
    }
  };

  function handlePreparation() {
    setIsCountingDown(true);
  }
  const handleStop = () => {
    if (
      mediaRecorderRef.current &&
      (mediaRecorderRef.current.state === "recording" ||
        mediaRecorderRef.current.state === "paused")
    ) {
      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const videoUrl = URL.createObjectURL(blob);
        setRecordedVideo(videoUrl);
        setStatus("stopped");
        stopTimer();

        // --- UPLOAD LOGIC MOVED HERE ---
        await uploadVideoToCloudinary(blob);

        cleanupStream();
        cleanupRecorder();
      };
      mediaRecorderRef.current.stop();
    }
  };

  const uploadVideoToCloudinary = async (blob) => {
    if (!questionId || !applicationId || !token) {
      toast.error("Cannot upload video: missing application context.");
      return;
    }

    const file = new File([blob], `video-response.webm`, { type: blob.type });

    try {
      setStatus("uploading");
      setUploadProgress(0);

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const response = await uploadApplicationVideo(
        file,
        questionId,
        applicationId,
        token
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      // IMPORTANT: Update the form state with the Cloudinary URL
      onChange(response.videoUrl);
      toast.success("Video uploaded successfully!");
      setStatus("stopped"); // Revert status to show preview
    } catch (error) {
      console.error("Video upload error:", error);
      toast.error("Failed to upload video. Please try again.");
      setStatus("stopped"); // Allow user to retry
    } finally {
      setUploadProgress(0);
    }
  };

  const handlePauseResume = () => {
    if (status === "recording") {
      mediaRecorderRef.current.pause();
      stopTimer();
      setStatus("paused");
    } else if (status === "paused") {
      mediaRecorderRef.current.resume();
      startTimer();
      setStatus("recording");
    }
  };

  const handleStartOver = () => {
    if (recordedVideo) {
      URL.revokeObjectURL(recordedVideo);
    }
    setRecordedVideo(null);
    onChange("");
    setRecordingTime(0);
    setStatus("idle");
    setIsCountingDown(true);
  };

  // ====================================================================
  // THE FIX: Robustly handle loading video metadata to get duration
  // ====================================================================
  const handleMetadata = () => {
    const videoElement = previewVideoRef.current;
    if (!videoElement) return;

    // 1. Check the duration. If it's a valid, finite number, use it.
    if (videoElement.duration && isFinite(videoElement.duration)) {
      setRecordingTime(videoElement.duration);
    } else {
      // 2. If duration is Infinity or NaN, it means the video metadata is not fully loaded.
      // We can force it by seeking to a point near the end.
      videoElement.currentTime = 1e101; // A very large number to seek to the end

      // 3. After seeking, the 'seeked' event will fire. We listen for it ONCE.
      const onSeeked = () => {
        // 4. Now that we've seeked, the duration should be correctly calculated.
        if (videoElement.duration && isFinite(videoElement.duration)) {
          setRecordingTime(videoElement.duration);
        }
        // 5. Reset currentTime back to the beginning for playback.
        videoElement.currentTime = 0;
        // 6. Remove the event listener so it doesn't fire again.
        videoElement.removeEventListener("seeked", onSeeked);
      };
      videoElement.addEventListener("seeked", onSeeked, { once: true });
    }
  };
  // ====================================================================
  // --- Effects ---

  useEffect(() => {
    if (value && !recordedVideo) {
      setRecordedVideo(value);
      setStatus("stopped");
    }
  }, [value]);

  useEffect(() => {
    return () => {
      stopTimer();
      cleanupStream();
      if (recordedVideo) {
        URL.revokeObjectURL(recordedVideo);
      }
    };
  }, []);

  // --- Render Logic ---

  const isRecordingView = status === "recording" || status === "paused";
  const isPreviewView = status === "stopped" && recordedVideo;
  const isIdleView = status === "idle" && !recordedVideo;
  return (
    <div className="space-y-4">
      {/* Video Display */}
      <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
        {isIdleView && // I think it's self explanatory
          (isCountingDown ? (
            <CounterDown
              onFinishCounting={handleStart}
              isCountingDown={isCountingDown}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
              <Video className="w-16 h-16 opacity-50" />
              <p className="mt-2">Click "Start Recording"</p>
            </div>
          ))}
        <video
          ref={videoRef}
          autoPlay
          muted
          className={`w-full h-full object-cover ${
            isRecordingView ? "block" : "hidden"
          }`}
        />
        {isPreviewView && (
          <video
            ref={previewVideoRef}
            src={recordedVideo}
            controls
            className="w-full h-full object-cover"
            onLoadedMetadata={handleMetadata} // Use the new robust handler
          />
        )}
      </div>

      {/* Timer Display */}
      {(isRecordingView || isPreviewView) && (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 bg-gray-800 rounded-full px-4 py-2">
            {status === "recording" && (
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            )}
            {status === "paused" && (
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
            )}
            <span className="text-white font-mono text-lg">
              {formatTime(recordingTime)} / {formatTime(MAX_RECORDING_TIME)}
            </span>
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex justify-center space-x-3">
        {status === "idle" && (
          <button
            disabled={isCountingDown}
            onClick={handlePreparation}
            className={`flex items-center px-6 py-3
               bg-red-600 hover:bg-red-700
            ${isCountingDown && "opacity-50 cursor-not-allowed"}
             text-white rounded-lg font-medium`}
          >
            <Video className="w-5 h-5 mr-2" />
            Start Recording
          </button>
        )}

        {isRecordingView && (
          <>
            <button
              onClick={handlePauseResume}
              className="flex items-center px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg"
            >
              {status === "paused" ? (
                <Play className="w-4 h-4 mr-2" />
              ) : (
                <Pause className="w-4 h-4 mr-2" />
              )}
              {status === "paused" ? "Resume" : "Pause"}
            </button>
            <button
              onClick={handleStop}
              className="flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
            >
              <StopCircle className="w-4 h-4 mr-2" />
              Stop
            </button>
          </>
        )}

        {status === "stopped" && (
          <button
            onClick={handleStartOver}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Record Again
          </button>
        )}
      </div>

      {/* URL Input */}
      <div className="text-center text-gray-400 text-sm">or</div>
      <input
        type="url"
        placeholder="Paste video URL here (YouTube, Vimeo, etc.)"
        value={
          typeof value === "string" && value.startsWith("http") ? value : ""
        }
        onChange={(e) => {
          const url = e.target.value;
          if (url) {
            handleStartOver();
          }
          onChange(url);
        }}
        className={`w-full bg-black bg-opacity-0 border rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none ${
          hasError ? "border-red-500" : "border-gray-600 focus:border-blue-500"
        }`}
      />
      {hasError && <p className="text-red-500 text-sm">{hasError}</p>}
    </div>
  );
};

export default VideoRecorder;
