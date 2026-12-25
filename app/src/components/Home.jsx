"use client";
import React from "react";
import { Link } from "react-router-dom";
import { BackgroundBeams } from "../ui/background-beams";

export function Home() {
  return (
    <div className="h-[40rem] w-full rounded-md bg-black relative flex flex-col items-center justify-center antialiased overflow-hidden">
      <div className="max-w-2xl mx-auto p-4 relative z-10">
        <h1 className="text-4xl md:text-7xl mb-4 bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-600 text-center font-sans font-bold">
          Flexible Solutions for Your Business/Work
        </h1>
        <p className="text-neutral-400 text-base md:text-lg mb-8 text-center">
          Generate professional offer letters, job contracts, rental leases, and freelance agreements in seconds.
        </p>
        <Link
          to="/product"
          className="inline-flex items-center px-6 py-3 rounded-full bg-white text-black font-semibold hover:bg-gray-200 transition-colors"
        >
          Explore Contracts
        </Link>
      </div>
      <BackgroundBeams />
    </div>
  );
}
