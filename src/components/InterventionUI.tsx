import React, { useState, useEffect } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { motion } from "framer-motion";

interface InterventionUIProps {
  session: {
    session_id: string;
    strategy_id: string;
    status: string;
  };
  websocketMessage: {
    type?: string;
    duration?: number;
    minutes_remaining?: number;
    step_number?: number;
    instruction?: string;
  } | null;
}

export default function InterventionUI({
  session,
  websocketMessage,
}: InterventionUIProps) {
  const [open, setOpen] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!websocketMessage) return;

    switch (websocketMessage.type) {
      case "pomodoro_start":
        if (websocketMessage.duration) {
          setTimeRemaining(websocketMessage.duration);
        }
        break;
      case "pomodoro_update":
        if (websocketMessage.minutes_remaining !== undefined) {
          setTimeRemaining(websocketMessage.minutes_remaining * 60);
        }
        break;
      case "pmr_step":
        if (websocketMessage.step_number !== undefined) {
          setCurrentStep(websocketMessage.step_number - 1);
        }
        break;
    }
  }, [websocketMessage]);

  const renderPomodoro = () => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const percentage = ((25 * 60 - timeRemaining) / (25 * 60)) * 100;

    return (
      <div className="text-center">
        <div className="mx-auto mb-8 h-48 w-48">
          <CircularProgressbar
            value={percentage}
            text={`${minutes}:${seconds.toString().padStart(2, "0")}`}
            styles={buildStyles({
              textSize: "24px",
              pathColor: "#667eea",
              textColor: "#333",
              trailColor: "#d6d6d6",
            })}
          />
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-white transition hover:bg-primary-dark"
          >
            {isPaused ? (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            )}
            {isPaused ? "Fortsetzen" : "Pausieren"}
          </button>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition hover:bg-gray-50"
          >
            Abbrechen
          </button>
        </div>
      </div>
    );
  };

  const renderPMR = () => {
    const steps = [
      "Füße",
      "Unterschenkel",
      "Oberschenkel",
      "Bauch",
      "Arme",
      "Schultern",
      "Nacken",
      "Gesicht",
    ];

    return (
      <div>
        {/* Custom Stepper */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            {steps.map((label, index) => (
              <div key={label} className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                    index <= currentStep
                      ? "bg-primary text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {index + 1}
                </div>
                <span className={`mt-1 text-xs ${
                  index <= currentStep ? "text-primary" : "text-gray-500"
                }`}>
                  {label}
                </span>
                {index < steps.length - 1 && (
                  <div
                    className={`mt-2 h-0.5 w-12 ${
                      index < currentStep ? "bg-primary" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-6 rounded-lg bg-blue-50 border border-blue-200 p-4">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-blue-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <p className="text-blue-800">
                {websocketMessage?.instruction || "Bereiten Sie sich vor..."}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="text-center">
          {/* Custom Circular Progress */}
          <div className="relative inline-flex items-center justify-center">
            <svg className="h-20 w-20 transform -rotate-90" viewBox="0 0 32 32">
              <circle
                cx="16"
                cy="16"
                r="14"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="16"
                r="14"
                fill="none"
                stroke="#667eea"
                strokeWidth="2"
                strokeDasharray={`${(currentStep / steps.length) * 87.96} 87.96`}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute text-sm font-semibold text-gray-700">
              {Math.round((currentStep / steps.length) * 100)}%
            </div>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Schritt {currentStep + 1} von {steps.length}
          </p>
        </div>
      </div>
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {session.strategy_id === "pomodoro_technique"
              ? "Pomodoro Timer"
              : "Progressive Muskelentspannung"}
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          {session.strategy_id === "pomodoro_technique"
            ? renderPomodoro()
            : renderPMR()}
        </div>
      </div>
    </div>
  );
}
