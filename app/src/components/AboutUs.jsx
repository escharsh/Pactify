import React from "react";
import { Link } from "react-router-dom";

const AboutUs = () => {
  return (
    <div className="bg-black text-white">
      {/* Hero Section */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
              About{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-600 font-sans font-bold">
                Pactify
              </span>
            </h1>
            <p className="mt-4 text-xl text-gray-300 max-w-3xl mx-auto">
              Simplifying legal documentation for businesses and individuals with powerful, intuitive contract generation tools.
            </p>
          </div>
        </div>
      </div>

      {/* Our Mission */}
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-white">Our Mission</h2>
        <div className="mt-6 text-lg text-gray-400 space-y-4">
          <p>
            At Pactify, we believe that legal documentation should be accessible to everyone,
            not just large corporations with dedicated legal teams. Our mission is to democratize
            contract creation and management through intuitive technology.
          </p>
          <p>
            We strive to simplify complex legal processes while maintaining the highest standards
            of accuracy and compliance. By combining cutting-edge technology with legal expertise,
            we provide a platform that anyone can use to create professional, legally-sound documents.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-12">
        <h2 className="text-3xl font-bold text-white">Our Vision</h2>
        <div className="rounded-xl p-1">
          <div className="rounded-lg p-6 h-full">
            <blockquote className="text-xl italic font-medium text-white">
              &ldquo;Our vision is a world where legal documentation is no longer a barrier to business growth and personal security, but rather an enabler of success for everyone.&rdquo;
            </blockquote>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center py-12 px-4">
        <h2 className="text-3xl font-semibold bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-500">
          Ready to Start?
        </h2>
        <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
          Join thousands of businesses and individuals who trust Pactify to create legally binding documents with ease.
        </p>
        <div className="mt-6">
          <Link
            to="/product"
            className="inline-block bg-white text-black px-6 py-3 rounded-full text-lg font-medium hover:bg-gray-200 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
