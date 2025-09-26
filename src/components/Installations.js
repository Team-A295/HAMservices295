import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GiDrill } from "react-icons/gi";
import { FaCity, FaMapMarkerAlt, FaHome, FaCalendarCheck



 } from "react-icons/fa";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";

export default function Installations() {
  const navigate = useNavigate();
  const location = useLocation();
  const { city = "", area = "" } = location.state || {};

  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  const installServices = [
    { name: "Ceiling Fan Installation", charges: "₹299-₹499", desc: "Professional mount and wiring for ceiling fans.", img: "/images/install/fan installation.png" },
    { name: "RO Water Purifier Installation", charges: "₹599-₹999", desc: "Wall or under-sink RO purifier fix & plumbing.", img: "/images/install/ROWinstallation.png" },
    { name: "Split AC Installation (1 Ton)", charges: "₹1,299-₹1,999", desc: "Indoor + outdoor unit setup, piping, gas charging.", img: "/images/install/ac1ton.png" },
    { name: "Split AC Installation (1.5 Ton)", charges: "₹1,499-₹2,299", desc: "Expert installation for 1.5 T split AC.", img: "/images/install/ac1.5ton.png" },
    { name: "Split AC Installation (2 Ton)", charges: "₹1,499-₹2,299", desc: "Expert installation for 2 T split AC.", img: "/images/install/ac2ton.png" },
    { name: "LED TV Wall Mounting", charges: "₹249-₹499", desc: "Secure mounting & wiring for LED/LCD Smart TVs.", img: "/images/install/Tvinstallation.png" },
    { name: "Geyser Installation", charges: "₹499-₹999", desc: "Electric or gas geyser mounting & plumbing.", img: "/images/install/geysarinstallation.png" },
    { name: "Washing Machine Installation", charges: "₹499-₹799", desc: "Top-/front-load installation & drainage setup.", img: "/images/install/washingmachine install.png" },
    { name: "Microwave Oven Installation", charges: "₹299-₹599", desc: "Wall mounting or countertop microwave setup.", img: "/images/install/microwaveoven install.png" },
    { name: "Electric Chimney Installation", charges: "₹399-₹799", desc: "Kitchen chimney mounting, duct work & suction check.", img: "/images/install/electrichimney install.png" },
    { name: "Refrigerator Installation", charges: "₹299-₹499", desc: "Positioning, connection & cooling check of fridge.", img: "/images/install/refrigerator install.png" },
    { name: "Dishwasher Installation", charges: "₹499-₹1,199", desc: "Built-in/hob built dishwasher plumbing & electrical setup.", img: "/images/install/dishwasher install.png" },
    { name: "Water Dispenser Installation", charges: "₹249-₹499", desc: "Cold/hot water dispenser plumbing & electrical setup.", img: "/images/install/waterdispenserinstall.png" }
  ];

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const all = await FireStoreService.getContractors();
        const installationContractors = all.filter(
          c => (c.category || "").toLowerCase() === "installations"
        );
        setContractors(installationContractors);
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
      alert("No installers available right now. Please try later.");
      return;
    }

    const randomInstaller = contractors[Math.floor(Math.random() * contractors.length)];

    const bookingData = {
      ...service,
      category: "Installations",
      city,
      area,
      userEmail: user.email,
      username: user.displayName || user.email.split("@")[0],
      contractor: randomInstaller,
    };

    const result = await FireStoreService.addBooking(user.uid, bookingData);
    if (result.success) {
      alert(`Booking successful! Assigned Installer: ${randomInstaller.name}`);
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
          Home Appliance Installation Services
          <GiDrill style={{ color: "gold", marginLeft: "8px" }} />
        </h1>

        {(city || area) && (
          <p style={{ color: "gold", fontWeight: "bold", marginTop: "10px" }}>
            <FaCity style={{ marginRight: "6px" }} />
            {city} &nbsp;
            <FaMapMarkerAlt style={{ marginRight: "6px" }} />
            {area}
          </p>
        )}

        <p>
          Certified technicians for reliable installations of household appliances. Choose from a wide variety of installation packages for fans, ACs, TVs, geysers, and more.
        </p>

        {loading && <p>Loading available installers...</p>}

        <div className="guys-grid">
          {installServices.map((service, idx) => (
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
