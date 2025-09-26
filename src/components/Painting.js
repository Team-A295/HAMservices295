import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPaintRoller, FaCity, FaMapMarkerAlt, FaHome, FaCalendarCheck } from "react-icons/fa";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";

export default function Painting() {
  const navigate = useNavigate();
  const location = useLocation();
  const { city = "", area = "" } = location.state || {};

  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  const paintingServices = [
    { name: "Living Room Painting", charges: "₹7,999", desc: "High-quality paint with smooth finish for your living room walls.", img: "/images/paintings/living room painting.png" },
    { name: "Bedroom Painting", charges: "₹5,999", desc: "Fresh and durable paint to revitalize your bedrooms.", img: "/images/paintings/bedroom painting.png" },
    { name: "Kitchen Painting", charges: "₹6,499", desc: "Moisture-resistant paint designed for kitchen walls.", img: "/images/paintings/kitchen painting.png" },
    { name: "Bathroom Painting", charges: "₹4,999", desc: "Waterproof and mold-resistant paint for bathrooms.", img: "/images/paintings/bathroom painting.png" },
    { name: "Wall Painting", charges: "₹12,999", desc: "Durable exterior paint for your home’s walls to withstand weather.", img: "/images/paintings/ext wall painting.png" },
    { name: "Fence Painting", charges: "₹3,999", desc: "Protective paint for fences with a beautiful finish.", img: "/images/paintings/fencepainting.png" },
    { name: "Gate Painting", charges: "₹4,499", desc: "Rust-resistant paint for metal and wooden gates.", img: "/images/paintings/gate painting.png" },
    { name: "Texture Painting", charges: "₹9,999", desc: "Add texture effects for a stylish wall design.", img: "/images/paintings/Texture paint specialized paint.png" },
    { name: "Wallpaper Installation", charges: "₹6,999", desc: "Professional wallpaper installation for unique interiors.", img: "/images/paintings/wallpaper install specialized painting.png" },
    { name: "Decorative Painting", charges: "₹8,999", desc: "Artistic painting to enhance your space’s character.", img: "/images/paintings/decorative paint specilaized paint.png" }
  ];

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const all = await FireStoreService.getContractors();
        const paintingContractors = all.filter(
          c => (c.category || "").toLowerCase() === "painting"
        );
        setContractors(paintingContractors);
      } catch (err) {
        console.error("Error fetching painters:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchContractors();
  }, []);

  const handleBooking = async (service) => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please login or signup to book a service.");
      navigate("/signup");
      return;
    }

    if (!contractors.length) {
      alert("No painters available right now. Please try later.");
      return;
    }

    const randomPainter = contractors[Math.floor(Math.random() * contractors.length)];

    const bookingData = {
      ...service,
      category: "Painting",
      city,
      area,
      userEmail: user.email,
      username: user.displayName || user.email.split("@")[0],
      contractor: randomPainter,
    };

    const result = await FireStoreService.addBooking(user.uid, bookingData);
    if (result.success) {
      alert(`Booking successful! Assigned Painter: ${randomPainter.name}`);
      navigate("/usermanidashbaord");
    } else {
      alert(`Booking failed: ${result.error}`);
    }
  };

  return (
    <div>
      <Header />

      <div className="guys-detail">
        <h1>
          Professional Painting Services
          <FaPaintRoller style={{ color: "gold", marginLeft: "8px" }} />
        </h1>

        {(city || area) && (
          <p style={{ color: "gold", fontWeight: "bold", marginTop: "10px" }}>
            <FaCity style={{ marginRight: "6px" }} />
            {city} &nbsp;
            <FaMapMarkerAlt style={{ marginRight: "6px" }} />
            {area}
          </p>
        )}

        <p>Choose from a variety of painting services for interiors, exteriors, and specialized finishes.</p>

        {loading && <p>Loading available painters...</p>}

        <div className="guys-grid">
          {paintingServices.map((service, idx) => (
            <div key={idx} className="guys-card">
              {service.img && (
                <div className="logo-container">
                  <img src={service.img} alt={service.name} className="service-logo" />
                </div>
              )}
              <h3>{service.name}</h3>
              <p>{service.desc}</p>
              <h4 className="guys-price">{service.charges}</h4>
              <button className="guys-btn" onClick={() => handleBooking(service)}>
                 <FaCalendarCheck style={{ marginRight: "6px" }} />
                Book Service
              </button>
            </div>
          ))}
        </div>

        <div className="back-btn-container">
          <button className="back-btn" onClick={() => navigate("/services")}>
            <FaHome style={{ marginRight: "6px" }} />
            Back to Services
          </button>
        </div>
      </div>
    </div>
  );
}
