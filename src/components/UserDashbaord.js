import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";
import {
  FaTools,
  FaBroom,
  FaTrashAlt,
  FaUserTie,
  FaCity,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUser,
} from "react-icons/fa";

const UserDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserBookings = async () => {
      const user = auth.currentUser;
      if (!user) {
        alert("Please login to view your dashboard.");
        navigate("/signup");
        return;
      }

      try {
        const userBookings = await FireStoreService.getUserBookings(user.uid);
        setBookings(userBookings || []);
      } catch (err) {
        console.error("Error fetching user bookings:", err);
        alert("Failed to load bookings.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserBookings();
  }, [navigate]);

  const handleClearBookings = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete all your bookings?"
    );
    if (!confirmDelete) return;

    setIsClearing(true);
    try {
      for (const booking of bookings) {
        await FireStoreService.deleteBooking(booking.id, auth.currentUser.uid);
      }
      setBookings([]);
      alert("All your bookings have been successfully deleted!");
    } catch (error) {
      alert("Something went wrong while clearing bookings.");
      console.error(error);
    } finally {
      setIsClearing(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
        return { backgroundColor: "green", color: "white" };
      case "CANCELLED":
        return { backgroundColor: "red", color: "white" };
      case "PENDING":
        return { backgroundColor: "orange", color: "white" };
      default:
        return { backgroundColor: "black", color: "white" };
    }
  };

  if (loading) {
    return (
      <div className="activity-container">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  return (
    <div>
      <Header />

      <div className="activity-container">
        <h2>
          <FaUser style={{ marginRight: "6px", color: "gold" }} />
          User Dashboard
        </h2>

        {bookings.length === 0 ? (
          <p>No recent activity found. Book a service to see your activity here.</p>
        ) : (
          <>
            <h3 style={{ color: "gold", marginBottom: "20px" }}>
              Total Bookings: {bookings.length}
            </h3>

            {bookings.map((booking, idx) => (
              <div key={booking.id || idx} className="activity-card" style={{ position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    top: "20px",
                    left: "25px",
                    fontWeight: "bold",
                    color: "gold",
                    fontSize: "1.1rem"
                  }}
                >
                  Booking No: {idx + 1}
                </div>

                <hr style={{ borderColor: "gold", borderWidth: "1px", borderStyle: "solid", margin: "30px 0" }} />

                {booking.username && (
                  <p><FaUser style={{ marginRight: "6px", color: "gold" }} /><b>Name:</b> {booking.username}</p>
                )}
                {booking.category && (
                  <p><FaTools style={{ marginRight: "6px", color: "gold" }} /><b>Category:</b> {booking.category}</p>
                )}
                {booking.name && (
                  <p><FaBroom style={{ marginRight: "6px", color: "gold" }} /><b>Service:</b> {booking.name}</p>
                )}
                {booking.charges && (
                  <p><FaMoneyBillWave style={{ marginRight: "6px", color: "gold" }} /><b>Charges:</b> {booking.charges}</p>
                )}
                {booking.city && (
                  <p><FaCity style={{ marginRight: "6px", color: "gold" }} /><b>City:</b> {booking.city}</p>
                )}
                {booking.area && (
                  <p><FaCity style={{ marginRight: "6px", color: "gold" }} /><b>Area:</b> {booking.area}</p>
                )}
                {booking.contractor?.name && (
                  <p>
                    <FaUserTie style={{ marginRight: "6px", color: "gold" }} /><b>Contractor:</b>{" "}
                    <span
                      style={{ color: "gold", cursor: "pointer", fontWeight: "bold" }}
                      onClick={() => navigate(`/contractor/${booking.contractor.id}`)}
                    >
                      {booking.contractor.name}
                    </span>
                  </p>
                )}
                {booking.createdAt && (
                  <p><FaCalendarAlt style={{ marginRight: "6px", color: "gold" }} /><b>Booking Date:</b> {booking.createdAt.toDate().toLocaleString()}</p>
                )}

                {booking.status && (
                  <div
                    style={{
                      display: "inline-block",
                      padding: "4px 8px",
                      borderRadius: "12px",
                      marginTop: "5px",
                      fontWeight: "bold",
                      fontSize: "12px",
                      ...getStatusStyle(booking.status)
                    }}
                  >
                    {booking.status.toUpperCase()}
                  </div>
                )}

                <hr style={{ borderColor: "gold", borderWidth: "1px", borderStyle: "solid", margin: "10px 0" }} />
              </div>
            ))}

            <button
              className="clear-btn"
              onClick={handleClearBookings}
              disabled={isClearing}
            >
              {isClearing ? "Clearing..." : <><FaTrashAlt style={{ marginRight: "6px" }} /> Clear All Bookings</>}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
