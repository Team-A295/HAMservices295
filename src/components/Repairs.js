import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaWrench,
  FaCity,
  FaMapMarkerAlt,
  FaHome,
  FaCalendarCheck
} from "react-icons/fa";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../css/Servicetypes.css";
import Header from "./Header";

export default function Repairs() {
  const navigate = useNavigate();
  const location = useLocation();
  const { city = "", area = "" } = location.state || {};

  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  const repairServices = [
    { name: "Mixer/Grinder Repair", charges: "₹249-₹399", desc: "Fix motor, blades, wiring issues, and maintenance.", img: "/images/repairs/mixergrinder repair.png" },
    { name: "Water Purifier Repair", charges: "₹299-₹799", desc: "RO/UV purifier troubleshooting & filter replacement.", img: "/images/repairs/waterpurifier repair.png" },
    { name: "Washing Machine Repair", charges: "₹399-₹799", desc: "Top-load/front-load, drainage, motor & drum fixes.", img: "/images/repairs/washing machinerepair.png" },
    { name: "Geyser Repair", charges: "₹349-₹1,000", desc: "Heating element replacement, thermostat, leakage fixes.", img: "/images/repairs/geyserrepair.png" },
    { name: "Inverter Repair", charges: "₹499-₹1,499", desc: "Battery/inverter, charger board & wiring repair.", img: "/images/repairs/inverterrepair.png" },
    { name: "Fridge Repair", charges: "₹299-₹1,099", desc: "Compressor, cooling fan, thermostat, gas refill.", img: "/images/repairs/fridgerepair.png" },
    { name: "Microwave Oven Repair", charges: "₹299-₹799", desc: "Magnetron, control panel, heating & turntable repair.", img: "/images/repairs/microwaveovenrepair.png" },
    { name: "Electric Chimney Repair", charges: "₹249-₹749", desc: "Motor, suction, filter, light & switch repairs.", img: "/images/repairs/electrichimneyrepair.png" },
    { name: "Dishwasher Repair", charges: "₹499-₹1,299", desc: "Spray arm, pump, control board & water inlet fixes.", img: "/images/repairs/dishwashrepair.png" },
    { name: "Air Conditioner Repair", charges: "₹499-₹1,499", desc: "Split/window AC, cooling/pressure/gas & condenser work.", img: "/images/repairs/ac repair.png" },
    { name: "TV Repair", charges: "₹399-₹1,299", desc: "LED/LCD/Smart TV service, panel & board issues.", img: "/images/repairs/TVrepair.png" },
    { name: "Water Dispenser Repair", charges: "₹249-₹699", desc: "Hot/cold water mechanisms, dispenser panel & cooling.", img: "/images/repairs/waterdispenserrepair.png" }
  ];

  useEffect(() => {
    const fetchContractors = async () => {
      try {
        const all = await FireStoreService.getContractors();
        const filtered = all.filter(c => (c.category || "").toLowerCase() === "repairs");
        setContractors(filtered);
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
      alert("No repair technicians available right now. Please try later.");
      return;
    }

    const randomTech = contractors[Math.floor(Math.random() * contractors.length)];
    const bookingData = {
      ...service,
      category: "Repairs",
      city,
      area,
      userEmail: user.email,
      username: user.displayName || user.email.split("@")[0],
      contractor: randomTech
    };

    const result = await FireStoreService.addBooking(user.uid, bookingData);
    if (result.success) {
      alert(`Booking successful! Assigned Technician: ${randomTech.name}`);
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
          Appliance & Repair Services
          <FaWrench style={{ color: "gold", marginLeft: "8px" }} />
        </h1>

        {/* ✅ Show selected city & area */}
        {(city || area) && (
          <p style={{ color: "gold", fontWeight: "bold", marginTop: "10px" }}>
            <FaCity style={{ marginRight: "6px" }} />
            {city} &nbsp;
            <FaMapMarkerAlt style={{ marginRight: "6px" }} />
            {area}
          </p>
        )}

        <p>Get certified technicians for appliance repair at your doorstep.</p>

        {loading && <p>Loading available technicians...</p>}

        <div className="guys-grid">
          {repairServices.map((service, idx) => (
            <div key={idx} className="guys-card">
              {service.img && (
                <div className="logo-container">
                  <img src={service.img} alt={service.name} className="service-logo" />
                </div>
              )}

              <h3>{service.name}</h3>
              <p>{service.desc}</p>
              <h4 className="guys-price">{service.charges}</h4>

              {/* ✅ Book button with cart icon */}
              <button className="guys-btn" onClick={() => handleBooking(service)}>
                 <FaCalendarCheck style={{ marginRight: "6px" }} />
                Book Service
              </button>
            </div>
          ))}
        </div>

        {/* ✅ Back button with home icon */}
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
