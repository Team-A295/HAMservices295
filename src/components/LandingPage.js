import React from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight, FaTools } from "react-icons/fa";
import "../css/MainPage.css";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <FaTools size={60} color="gold" className="landing-icon" />
      <h1 className="landing-title">Welcome to OnlineServices</h1>
      <p className="landing-description">
        OnlineServices is your one-stop platform to book skilled contractors
        and manage your service needs efficiently. Choose services, book
        trusted professionals, and track your requests—all in one place.
      </p>

      <button className="mani-btn" onClick={() => navigate("/main")}>
        Get Started <FaArrowRight />
      </button>
    </div>
  );
}
