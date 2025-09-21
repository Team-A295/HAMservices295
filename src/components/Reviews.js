import React, { useEffect, useState } from "react";
import { db } from "../firebasecommunicate/firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot
} from "firebase/firestore";

import "../css/Reviews.css"; // <- optional separate CSS file

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Query: latest reviews first
    const q = query(
      collection(db, "userReviewsBF"),
      orderBy("createdAt", "desc")
    );

    // Real-time listener
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReviews(list);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching reviews:", err);
        setLoading(false);
      }
    );

    // Clean up listener on unmount
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <p className="reviews-loading">Loading reviews…</p>;
  }

  if (reviews.length === 0) {
    return <p className="reviews-empty">No reviews yet.</p>;
  }

  return (
    <div className="reviews-container">
      <h2 className="reviews-title">Customer Reviews</h2>

      {reviews.map((r) => (
        <div key={r.id} className="review-card">
          <div className="review-header">
            <h3 className="review-user">{r.userName}</h3>
            <span className="review-rating">
              {r.starRating} ★
            </span>
          </div>

          <p className="review-service">
            {r.serviceName} – Contractor: {r.contractorId}
          </p>

          <p className="review-text">{r.reviewText}</p>

          <div className="review-images">
            <figure>
              <img
                src={r.beforeImageURL}
                alt="Before"
                className="review-image"
              />
              <figcaption>Before</figcaption>
            </figure>

            <figure>
              <img
                src={r.afterImageURL}
                alt="After"
                className="review-image"
              />
              <figcaption>After</figcaption>
            </figure>
          </div>

          <small className="review-date">
            {r.createdAt?.toDate
              ? r.createdAt.toDate().toLocaleString()
              : ""}
          </small>
        </div>
      ))}
    </div>
  );
}
