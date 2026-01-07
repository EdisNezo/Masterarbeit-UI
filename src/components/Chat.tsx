"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import useWebSocket from 'react-use-websocket';
import MessageBubble from "./MessageBubble";
import StrategyCard from "./StrategyCard";
import InterventionUI from "./InterventionUI";

const WS_URL = "ws://localhost:8000/ws";

interface Message {
  id: string;
  type: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  metadata?: {
    questions?: string[];
    strategies?: Array<{
      id: string;
      name: string;
      description: string;
      estimated_duration: number;
      effectiveness_score: number;
      steps: string[];
    }>;
  };
}

interface InterventionSession {
  session_id: string;
  strategy_id: string;
  status: string;
  current_step: number;
  total_steps: number;
}

export default function Chat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentSession, setCurrentSession] = useState<InterventionSession | null>(null);
  const [clientId] = useState(() => Math.random().toString(36).substring(2, 11));
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const { sendJsonMessage, lastJsonMessage } = useWebSocket(
    `${WS_URL}/${clientId}`,
    {
      onOpen: () => {
        console.log("WebSocket Connected");
        // Begrüßungsnachricht hinzufügen
        const welcomeMessage: Message = {
          id: "welcome",
          type: "assistant",
          content: "Hallo! Wie kann ich dir heute helfen, deinen Technostress zu bewältigen?",
          timestamp: new Date(),
        };
        setMessages([welcomeMessage]);
      },
      onError: (error) => console.error("WebSocket Error:", error),
      shouldReconnect: () => true,
    }
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleWebSocketMessage = useCallback((message: {
    type: string;
    questions?: string[];
    strategies?: Array<{
      id: string;
      name: string;
      description: string;
      estimated_duration: number;
      effectiveness_score: number;
      steps: string[];
    }>;
    session?: InterventionSession;
  }) => {
    setIsTyping(false);

    switch (message.type) {
      case "clarification_needed":
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          type: "assistant",
          content: "Ich benötige noch ein paar Informationen, um dir besser helfen zu können:",
          timestamp: new Date(),
          metadata: { questions: message.questions },
        }]);
        break;

      case "strategies":
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          type: "assistant",
          content: "Basierend auf deiner Situation empfehle ich folgende Strategien:",
          timestamp: new Date(),
          metadata: { strategies: message.strategies },
        }]);
        break;

      case "intervention_started":
        if (message.session) {
          setCurrentSession(message.session);
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            type: "system",
            content: `Intervention "${message.session!.strategy_id}" wurde gestartet.`,
            timestamp: new Date(),
          }]);
        }
        break;
    }
  }, []);

  useEffect(() => {
    if (lastJsonMessage) {
      handleWebSocketMessage(lastJsonMessage as {
        type: string;
        questions?: string[];
        strategies?: Array<{
          id: string;
          name: string;
          description: string;
          estimated_duration: number;
          effectiveness_score: number;
          steps: string[];
        }>;
        session?: InterventionSession;
      });
    }
  }, [lastJsonMessage, handleWebSocketMessage]);

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);

    sendJsonMessage({
      type: "message",
      content: input,
    });

    setInput("");
    setIsTyping(true);
  };

  const handleStrategySelect = (strategyId: string) => {
    sendJsonMessage({
      type: "select_strategy",
      strategy_id: strategyId,
    });
  };

  return (
    <div className="flex h-screen flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-secondary p-4 text-white shadow-md">
        <h1 className="text-xl font-bold">Technostress Assistant</h1>
        <p className="text-sm opacity-80">
          Ich bin hier, um dir bei technologiebedingtem Stress zu helfen
        </p>
      </header>

      {/* Messages Area */}
      <div className="flex-grow overflow-y-auto p-4 space-y-6">
        {messages.map((message) => (
          <div key={message.id}>
            {message.type === "system" ? (
              <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 p-3">
                <div className="flex items-center">
                  <svg className="h-5 w-5 text-blue-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="text-blue-800 text-sm">{message.content}</span>
                </div>
              </div>
            ) : (
              <MessageBubble message={{ 
                id: message.id,
                type: message.type as "user" | "assistant",
                content: message.content,
                timestamp: message.timestamp
              }} />
            )}
            
            {/* Clarification Questions */}
            {message.metadata?.questions && (
              <div className="mt-4 ml-12 flex flex-wrap gap-2">
                {message.metadata.questions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    className="rounded-full border border-primary px-3 py-1 text-sm text-primary transition hover:bg-primary hover:text-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            
            {/* Strategy Cards */}
            {message.metadata?.strategies && (
              <div className="mt-4 ml-12 flex flex-col gap-3">
                {message.metadata.strategies.map((strategy) => (
                  <StrategyCard
                    key={strategy.id}
                    strategy={strategy}
                    onSelect={() => handleStrategySelect(strategy.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Assistant schreibt</span>
            <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:-0.3s]"></div>
            <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:-0.15s]"></div>
            <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Intervention UI */}
      {currentSession && (
        <InterventionUI
          session={currentSession}
          websocketMessage={lastJsonMessage as {
            type?: string;
            duration?: number;
            minutes_remaining?: number;
            step_number?: number;
            instruction?: string;
          } | null}
        />
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Beschreibe, was dich gerade belastet..."
            rows={1}
            className="w-full resize-none rounded-lg border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="rounded-lg bg-primary px-4 py-2 text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Senden
          </button>
        </div>
      </div>
    </div>
  );
}
