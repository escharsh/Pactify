import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const Header = () => {
  return (
    <nav className="flex flex-wrap items-center w-full justify-between gap-4 bg-black text-white pb-2">
      {/* Logo */}
      <Link to="/" className="flex items-center">
        <img
          src="/logo.jpg"
          alt="Pactify logo"
          className="w-28 h-16 object-contain bg-none"
        />
      </Link>

      {/* Nav Links */}
      <div className="flex space-x-6 md:space-x-8">
        <Link to="/" className="text-white hover:text-gray-300 transition-colors">
          Home
        </Link>
        <Link to="/product" className="text-white hover:text-gray-300 transition-colors">
          Product
        </Link>
        <Link to="/about" className="text-white hover:text-gray-300 transition-colors">
          About
        </Link>
      </div>

      {/* CTA Button */}
      <div>
        <Link
          to="/product"
          className="bg-white text-[#0A031B] px-4 py-2 justify-center rounded-full hover:bg-gray-200 transition-colors flex items-center gap-1"
        >
          Get Started
          <ChevronRight size={18} />
        </Link>
      </div>
    </nav>
  );
};

export default Header;
