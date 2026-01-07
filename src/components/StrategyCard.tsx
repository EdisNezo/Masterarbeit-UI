import React from "react";

interface Strategy {
  id: string;
  name: string;
  description: string;
  estimated_duration: number;
  effectiveness_score: number;
  steps: string[];
}

interface StrategyCardProps {
  strategy: Strategy;
  onSelect: () => void;
}

export default function StrategyCard({
  strategy,
  onSelect,
}: StrategyCardProps) {
  return (
    <div className="max-w-md rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <h3 className="font-bold text-gray-900">{strategy.name}</h3>
        <span className="text-xs font-semibold text-gray-500">
          ~{strategy.estimated_duration} min
        </span>
      </div>
      <p className="mt-1 text-sm text-gray-600">{strategy.description}</p>
      <div className="mt-3">
        <h4 className="text-xs font-semibold text-gray-500">Erste Schritte:</h4>
        <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-gray-600">
          {strategy.steps.slice(0, 2).map((step: string, i: number) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      </div>
      <button
        onClick={onSelect}
        className="mt-4 w-full rounded-md bg-secondary px-3 py-2 text-sm font-semibold text-white transition hover:bg-secondary-dark"
      >
        Diese Strategie wählen
      </button>
    </div>
  );
}
