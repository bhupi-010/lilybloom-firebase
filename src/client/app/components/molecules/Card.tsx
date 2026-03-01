"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div
      className={`w-full bg-[var(--color-surface)] shadow-sm rounded-xl p-4 border border-[var(--color-border)] ${className ?? ""}`}
    >
      {children}
    </div>
  );
};

export default Card;
