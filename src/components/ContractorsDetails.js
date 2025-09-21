import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import FireStoreService from "../firebasecommunicate/FireStore";
import "../App.css";
import Header from "./Header";
import { FaStar } from "react-icons/fa";
import ReactCompareImage from "react-compare-image";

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
  if (!contractor)
    return <p className="text-center mt-10">Contractor not found</p>;

  return (
    <div>
      <Header />
      <div className="contractor-page-container">
        <h1>{contractor.name}</h1>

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
            <p>
              <b>Skill:</b> {contractor.skill}
            </p>
            <p>
              <b>Experience:</b> {contractor.exp}
            </p>
            <p>
              <b>Charges:</b> {contractor.charges}
            </p>
            <p>
              <b>Rating:</b>{" "}
              {[...Array(Math.round(contractor.rating || 0))].map((_, i) => (
                <FaStar key={i} style={{ color: "gold" }} />
              ))}{" "}
              {contractor.rating || "N/A"}/5
            </p>
            <p>
              <b>Category:</b> {contractor.category}
            </p>
          </div>
        </div>

        {/* Before & After Images */}
        {contractor.beforeImage && contractor.afterImage && (
          <div className="before-after-section" style={{ marginTop: "30px" }}>
            <h2
              style={{
                color: "gold",
                textAlign: "center",
                marginBottom: "15px",
              }}
            >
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
          <h2>Reviews</h2>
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

        <div style={{ textAlign: "center", marginTop: "30px", }}>
          <Link to="/contractors" className="clear-btn">
            Back to Contractors
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ContractorDetails;
