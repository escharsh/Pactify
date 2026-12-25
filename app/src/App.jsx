import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import ContractForm from "./components/ContractForm";
import AboutUs from "./components/AboutUs";
import FrontPage from "./components/FrontPage";
import Product from "./components/Product";

function App() {
  return (
    <Router>
      <div className="w-full min-h-screen p-5 bg-black shadow-md text-center text-gray-800">
        <Header />
        <Routes>
          <Route path="/" element={<FrontPage />} />
          <Route path="/product" element={<Product />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/ContractForm" element={<ContractForm />} />
          <Route path="*" element={<FrontPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
