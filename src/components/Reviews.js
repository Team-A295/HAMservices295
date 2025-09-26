import React, { useEffect, useState } from "react";
import { db } from "../firebasecommunicate/firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";
import { 
  FaStar, 
  FaArrowLeft, 
  FaTools, 
  FaPaintRoller, 
  FaBroom, 
  FaTruckMoving, 
  FaUserTie 
} from "react-icons/fa";
import "../css/Reviews.css";
import { useNavigate } from "react-router-dom";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Category icons
  const categoryIcons = {
    cleaning: <FaBroom style={{ marginRight: "6px", color: "gold" }} />,
    repairs: <FaTools style={{ marginRight: "6px", color: "gold" }} />,
    painting: <FaPaintRoller style={{ marginRight: "6px", color: "gold" }} />,
    installations: <FaUserTie style={{ marginRight: "6px", color: "gold" }} />,
    packersandmovers: <FaTruckMoving style={{ marginRight: "6px", color: "gold" }} />,
    others: <FaUserTie style={{ marginRight: "6px", color: "gold" }} />,
  };

  useEffect(() => {
    const q = query(collection(db, "userReviewsBF"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setReviews(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching reviews:", err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  if (loading) return <p className="reviews-loading">Loading reviews…</p>;
  if (reviews.length === 0) return <p className="reviews-empty">No reviews yet.</p>;

  return (
    <div className="reviews-container">
      <h2 className="reviews-title">
        <FaStar style={{ marginRight: "8px", color: "gold" }} />
        Customer Reviews
      </h2>

      {reviews.map((r) => {
        const categoryKey = (r.category || "others").toLowerCase();
        return (
          <div key={r.id} className="review-card">
            <div className="review-header">
              <h3 className="review-user">{r.userName}</h3>
              <span className="review-rating">
                {[...Array(r.starRating || 0)].map((_, i) => (
                  <FaStar key={i} style={{ color: "gold" }} />
                ))}{" "}
                {r.starRating || "N/A"}/5
              </span>
            </div>

            <p className="review-service">
              {categoryIcons[categoryKey]}
              <strong>Category:</strong> {r.category || "Others"} |{" "}
              <strong>Service:</strong> {r.serviceName} |{" "}
              <strong>Contractor:</strong> {r.contractorName || r.contractorId}
            </p>

            <p className="review-text">{r.reviewText}</p>

            {r.beforeImageURL && r.afterImageURL && (
              <div className="review-images">
                <figure>
                  <img src={r.beforeImageURL} alt="Before" className="review-image" />
                  <figcaption>Before</figcaption>
                </figure>
                <figure>
                  <img src={r.afterImageURL} alt="After" className="review-image" />
                  <figcaption>After</figcaption>
                </figure>
              </div>
            )}

            <small className="review-date">
              {r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString() : ""}
            </small>
          </div>
        );
      })}

      <div className="back-home-btn-container">
        <button className="back-home-btn" onClick={() => navigate("/")}>
          <FaArrowLeft style={{ marginRight: "6px" }} />
          Back to Home
        </button>
      </div>
    </div>
  );
}
