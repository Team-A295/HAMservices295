import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import FireStoreService from "../firebasecommunicate/FireStore";
import { auth } from "../firebasecommunicate/firebase";
import "../css/MainPage.css";

// ✅ Importing icons
import { FaUser, FaUserPlus, FaSignInAlt, FaServicestack, FaInfoCircle,
         FaQuestionCircle, FaUsers, FaUserCircle, FaStar, FaUserShield, } from "react-icons/fa";

const Header = () => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (auth.currentUser) {
        try {
          const res = await FireStoreService.getUserRole(auth.currentUser.uid);
          if (res.success) setUserRole(res.role);
        } catch (err) {
          console.error("Failed to fetch user role:", err);
        }
      }
      setLoading(false);
    };
    fetchRole();
  }, []);

  return (
    <header className="main-header-container">
      <div className="main-header">
        <h1
          className="logo"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/main")}
        >
          <FaServicestack style={{ marginRight: "6px" }} />ONLINESERVICES
        </h1>

        <div className="main-nav">
          <button className="nav-btn" onClick={() => navigate("/profile")}>
            <FaUser style={{ marginRight: "6px" }} /> Profile
          </button>

          <button className="nav-btn" onClick={() => navigate("/signup")}>
            <FaUserPlus style={{ marginRight: "6px" }} /> Signup
          </button>

          <button className="nav-btn" onClick={() => navigate("/signin")}>
            <FaSignInAlt style={{ marginRight: "6px" }} /> Signin
          </button>

          <button className="nav-btn" onClick={() => navigate("/services")}>
            <FaServicestack style={{ marginRight: "6px" }} /> Services
          </button>

          <button className="nav-btn" onClick={() => navigate("/about")}>
            <FaInfoCircle style={{ marginRight: "6px" }} /> About
          </button>

          <button className="nav-btn" onClick={() => navigate("/help")}>
            <FaQuestionCircle style={{ marginRight: "6px" }} /> Help
          </button>

          <button className="nav-btn" onClick={() => navigate("/contractors")}>
            <FaUsers style={{ marginRight: "6px" }} /> Contractors
          </button>

          <button className="nav-btn" onClick={() => navigate("/usermanidashbaord")}>
            <FaUserCircle style={{ marginRight: "6px" }} /> User Dashboard
          </button>

          <button className="nav-btn" onClick={() => navigate("/reviews")}>
            <FaStar style={{ marginRight: "6px" }} /> Reviews
          </button>

          {!loading && userRole === "admin" && (
            <button className="nav-btn" onClick={() => navigate("/admanidashbaord")}>
              <FaUserShield style={{ marginRight: "6px" }} /> Admin Dashboard
            </button>
          )}
        </div>
      </div>

      <hr
        style={{
          borderColor: "white",
          borderWidth: "1px",
          borderStyle: "solid",
          margin: "5px 0"
        }}
      />
    </header>
  );
};

export default Header;
