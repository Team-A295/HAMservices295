import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebasecommunicate/firebase";
import Header from "./Header";
import "../css/Services.css";
import {
  FaCity,
  FaMapMarkerAlt,
  FaBroom,
  FaTools,
  FaCogs,
  FaPaintRoller,
  FaTruckMoving,
  FaHome,
  FaUserCircle   // 👈 new icon for welcome
} from "react-icons/fa";

const Services = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedArea, setSelectedArea] = useState("");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUsername(user.displayName || user.email.split("@")[0]);
      } else {
        setUsername("");
      }
    });
    return () => unsubscribe();
  }, []);

  const cities = {
    Rajahmundry: ["Devi Chowk", "Kotipalli Bus Stand", "Morampudi", "Diwancheruvu", "Danavaipeta", "Lalacheruvu"],
    Kakinada: ["Main Road", "Sarpavaram", "Bhanugudi Junction", "Jagannaickpur", "Gandhi Nagar"],
    Hyderabad: ["Madhapur", "Gachibowli", "Kukatpally", "Banjara Hills", "Secunderabad"],
    Vijayawada: ["Benz Circle", "Governorpet", "Gunadala", "Patamata", "Poranki"],
    Visakhapatnam: ["MVP Colony", "Dwaraka Nagar", "Gajuwaka", "Seethammadhara", "Beach Road"],
    Guntur: ["Brodipet", "Arundelpet", "Lodge Center", "Kothapet", "Patnam Bazar"],
    Warangal: ["Hanamkonda", "Kazipet", "Nakkalagutta", "Subedari", "Bhadrakali"],
    Tirupati: ["Alipiri", "Kapila Teertham", "Korlagunta", "Tata Nagar", "RC Road"]
  };

  const goToServicePage = (service) => {
    if (!auth.currentUser) {
      alert("Please sign in first!");
      navigate("/signin");
      return;
    }

    if (!selectedCity || !selectedArea) {
      alert("Please select both City and Area before continuing.");
      return;
    }

    const routes = {
      Cleaning: "/cleaning",
      Repairs: "/repairs",
      Installations: "/installations",
      Painting: "/painting",
      PackersMovers: "/packersandmovers",
    };

    navigate(routes[service], {
      state: { city: selectedCity, area: selectedArea },
    });
  };

  // Mapping of services to icons
  const serviceIcons = {
    Cleaning: <FaBroom style={{ marginRight: "6px" }} />,
    Repairs: <FaTools style={{ marginRight: "6px" }} />,
    Installations: <FaCogs style={{ marginRight: "6px" }} />,
    Painting: <FaPaintRoller style={{ marginRight: "6px" }} />,
    PackersMovers: <FaTruckMoving style={{ marginRight: "6px" }} />,
  };

  return (
    <div className="header">
      <Header />

      <div className="services-page">

        <div className="welcome-section">
          <h2 className="username-text" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <FaUserCircle style={{ color: "gold" }} />
            {username ? `Welcome, ${username}!` : "Welcome, Guest!"}
          </h2>
        </div>

        <div className="page-description">
          <p>
            At <b style={{color:'gold',}}>Online Services</b>, we provide fast, reliable, and affordable
            home & office solutions — from cleaning and repairs to expert
            installations and moving services.
          </p>
          <p>
            Simply select your city, choose your area, and pick the service you
            need. Our professionals will take care of the rest!
          </p>
        </div>

        {/* City selection */}
        <h2 className="section-title" style={{ color: "gold", borderBottom: "none" }}>
          <FaCity style={{ marginRight: "8px" }} />
          Select the City to Provide Services
        </h2>
        <div className="btn-grid">
          {Object.keys(cities).map((city) => (
            <button
              key={city}
              onClick={() => {
                setSelectedCity(city);
                setSelectedArea("");
              }}
              className={`mani-btn ${selectedCity === city ? "selected" : ""}`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Area selection */}
        {selectedCity && (
          <>
            <h3 className="section-title" style={{ color: "gold", borderBottom: "none" }}>
              <FaMapMarkerAlt style={{ marginRight: "8px" }} />
              Select an Area in {selectedCity}
            </h3>
            <div className="btn-grid">
              {cities[selectedCity].map((area) => (
                <button
                  key={area}
                  onClick={() => setSelectedArea(area)}
                  className={`mani-btn ${selectedArea === area ? "selected" : ""}`}
                >
                  {area}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Service selection */}
        {selectedArea && (
          <>
            <h2 className="section-title" style={{ color: "gold", borderBottom: "none" }}>
              Choose a Service Category
            </h2>
            <div className="btn-grid">
              {Object.keys(serviceIcons).map((service) => (
                <button
                  key={service}
                  onClick={() => goToServicePage(service)}
                  className="mani-btn"
                >
                  {serviceIcons[service]} {service}
                </button>
              ))}
            </div>
          </>
        )}

  
        <div className="back-home-container">
          <button
            className="back-home-btn mani-btn"
            onClick={() => navigate("/")}
          >
            <FaHome style={{ marginRight: "6px" }} />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Services;
