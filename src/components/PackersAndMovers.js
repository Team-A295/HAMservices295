import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaTruckMoving, FaCity, FaMapMarkerAlt, FaHome,FaCalendarCheck, } from "react-icons/fa";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";

export default function PackersAndMovers() {
  const navigate = useNavigate();
  const location = useLocation();
  const { city = "", area = "" } = location.state || {};

  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  const servicesList = [
    { name: "Household Shifting - 1BHK", charges: "₹4,999", desc: "Safe packing and shifting of 1BHK household goods locally or domestically.", img: "/images/packersmovers/shifting 1bhk.png" },
    { name: "Household Shifting - 2BHK", charges: "₹8,999", desc: "Complete packing and moving service for 2BHK homes including fragile items.", img: "/images/packersmovers/shifting 2bhk.png" },
    { name: "Household Shifting - 3BHK", charges: "₹12,999", desc: "Comprehensive packing and moving for 3BHK homes with special care for valuables.", img: "/images/packersmovers/shifting 3bhk.png" },
    { name: "Office Relocation", charges: "₹29,999", desc: "Professional handling and shifting of large corporate offices.", img: "/images/packersmovers/office relocation.png" },
    { name: "Industrial Shifting", charges: "Contact for Quote", desc: "Specialized services for shifting heavy machinery and industrial equipment.", img: "/images/packersmovers/industrial shift.png" },
    { name: "Vehicle Transportation - Car", charges: "₹3,499", desc: "Safe and secure car transportation with door-to-door delivery.", img: "/images/packersmovers/vehicle transport car.png" },
    { name: "Vehicle Transportation - Bike", charges: "₹1,299", desc: "Reliable bike transportation services with careful handling.", img: "/images/packersmovers/vehicle transport bike.png" },
    { name: "Storage and Warehousing", charges: "₹2,499/month", desc: "Secure storage for your belongings with easy access and flexible duration.", img: "/images/packersmovers/storage and warehousing .png" },
    { name: "Packing Services Only", charges: "₹999 onwards", desc: "Professional packing of goods with high-quality materials for self-transport.", img: "/images/packersmovers/pack service.png" },
    { name: "Unpacking Services", charges: "₹799 onwards", desc: "Expert unpacking and setup services at your destination.", img: "/images/packersmovers/unpack service.png" },
    { name: "Fragile Goods Handling", charges: "₹1,499 onwards", desc: "Special care and customized packing for delicate and fragile items.", img: "/images/packersmovers/fragile tems.png" }
  ];

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const all = await FireStoreService.getContractors();
        const moversContractors = all.filter(
          c => (c.category || "").toLowerCase() === "packersandmovers"
        );
        setContractors(moversContractors);
      } catch (err) {
        console.error("Error fetching contractors:", err);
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
      alert("No movers available right now. Please try later.");
      return;
    }

    const randomContractor = contractors[Math.floor(Math.random() * contractors.length)];
    const bookingData = {
      ...service,
      category: "Packers and Movers",
      city,
      area,
      userEmail: user.email,
      username: user.displayName || user.email.split("@")[0],
      contractor: randomContractor,
    };

    const result = await FireStoreService.addBooking(user.uid, bookingData);
    if (result.success) {
      alert(`Booking successful! Assigned Contractor: ${randomContractor.name}`);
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
          Professional Packers and Movers Services
          <FaTruckMoving style={{ color: "gold", marginLeft: "8px" }} />
        </h1>

        {/* ✅ Show selected city & area */}
        {(city || area) && (
          <p style={{ color: "gold", fontWeight: "bold", marginTop: "10px" }}>
            <FaCity style={{ marginRight: "6px" }} /> {city} &nbsp;
            <FaMapMarkerAlt style={{ marginRight: "6px" }} /> {area}
          </p>
        )}

        <p>Choose from a variety of reliable packing and moving packages for homes, offices, vehicles, and more.</p>

        {loading && <p>Loading available movers...</p>}

        <div className="guys-grid">
          {servicesList.map((service, idx) => (
            <div key={idx} className="guys-card">
              {service.img && (
                <div className="logo-container">
                  <img src={service.img} alt={service.name} className="service-logo" />
                </div>
              )}
              <h3>{service.name}</h3>
              <p>{service.desc}</p>
              <h4 className="guys-price">{service.charges}</h4>

              {/* 🆕 Book Service button with cart icon */}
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
