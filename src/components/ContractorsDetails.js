// src/pages/ContractorDetails.js
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";
import { FaStar, FaTools, FaHome, FaArrowLeft, FaPaintRoller, FaBroom, FaTruckMoving, FaCogs } from "react-icons/fa";
import ReactCompareImage from "react-compare-image";

const categoryIcons = {
  cleaning: <FaBroom style={{ marginRight: "6px", color: "gold" }} />,
  repairs: <FaTools style={{ marginRight: "6px", color: "gold" }} />,
  painting: <FaPaintRoller style={{ marginRight: "6px", color: "gold" }} />,
  installations: <FaCogs style={{ marginRight: "6px", color: "gold" }} />,
  packersandmovers: <FaTruckMoving style={{ marginRight: "6px", color: "gold" }} />,
  others: <FaHome style={{ marginRight: "6px", color: "gold" }} />,
};

const ContractorDetails = () => {
  const { id } = useParams();
  const [contractor, setContractor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContractor = async () => {
      const result = await FireStoreService.getContractorById(id);
      if (result.success) {
        setContractor(result.data);
      } else {
        setContractor(null);
        alert("Contractor not found");
      }
      setLoading(false);
    };
    fetchContractor();
  }, [id]);

  if (loading) return <p>Loading contractor details...</p>;
  if (!contractor) return <p className="text-center mt-10">Contractor not found</p>;

  const categoryKey = (contractor.category || "others").toLowerCase();

  return (
    <div>
      <Header />
      <div className="contractor-page-container">
        {/* Contractor Name */}
        <h1>
          {categoryIcons[categoryKey] || categoryIcons["others"]}
          {contractor.name}
        </h1>

        {/* Contractor Details */}
        <div className="details-section">
          {contractor.img && (
            <img
              src={contractor.img}
              alt={contractor.name}
              className="worker-img"
              style={{ maxWidth: "300px", borderRadius: "10px" }}
            />
          )}
          <div className="details-text">
            <p><strong>Skill:</strong> {contractor.skill}</p>
            <p><strong>Experience:</strong> {contractor.exp}</p>
            <p><strong>Charges:</strong> {contractor.charges}</p>
            <p>
              <strong>Rating:</strong>{" "}
              {[...Array(Math.round(contractor.rating || 0))].map((_, i) => (
                <FaStar key={i} style={{ color: "gold" }} />
              ))}{" "}
              {contractor.rating || "N/A"}/5
            </p>
            <p>
              <strong>Category:</strong> {categoryIcons[categoryKey]} {contractor.category}
            </p>
          </div>
        </div>

        {/* Before & After Images */}
        {contractor.beforeImage && contractor.afterImage && (
          <div className="before-after-section" style={{ marginTop: "30px" }}>
            <h2 style={{ color: "gold", textAlign: "center", marginBottom: "15px" }}>
              Before & After Work
            </h2>
            <ReactCompareImage
              leftImage={contractor.beforeImage}
              rightImage={contractor.afterImage}
              sliderLineColor="gold"
            />
          </div>
        )}

        {/* Reviews */}
        <div className="reviews-section" style={{ marginTop: "30px" }}>
          <h2>
            <FaStar style={{ marginRight: "6px", color: "gold" }} />
            Reviews
          </h2>
          {contractor.reviews?.length > 0 ? (
            <ul>
              {contractor.reviews.map((rev, idx) => (
                <li key={idx} className="review-item">
                  <strong>{rev.user || "Anonymous"}</strong>{" "}
                  {[...Array(rev.stars || 0)].map((_, i) => (
                    <FaStar key={i} style={{ color: "gold" }} />
                  ))}
                  {rev.stars ? ` ${rev.stars}/5` : ""}: {rev.comment}
                </li>
              ))}
            </ul>
          ) : (
            <p>No reviews yet.</p>
          )}
        </div>

        {/* Back Button */}
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <Link to="/contractors" className="clear-btn">
            <FaArrowLeft style={{ marginRight: "6px" }} />
            Back to Contractors
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ContractorDetails;
