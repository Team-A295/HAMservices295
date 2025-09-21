import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { FaBars, FaUser, FaBook, FaStar } from "react-icons/fa";
import { auth } from "../firebasecommunicate/firebase";
import FireStoreService from "../firebasecommunicate/FireStore";
import Header from "./Header";
import "../css/Profile.css";

const CLOUDINARY_UPLOAD_PRESET = "reviews_beforeafter";
const CLOUDINARY_CLOUD_NAME = "de1r4iyix";
const CLOUDINARY_API_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

export default function UserProfile() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState("profile");

  const [selectedContractorId, setSelectedContractorId] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  // Sidebar toggle
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoading(false);
        navigate("/signin");
        return;
      }
      try {
        setLoading(true);
        const prof = await FireStoreService.getUserProfile(user.uid);
        if (!prof.success) throw new Error(prof.error);

        const myBookings = await FireStoreService.getUserBookings(user.uid);
        const updatedBookings = myBookings.map(b => {
          if (!b.contractorId && b.contractor?.id) b.contractorId = b.contractor.id;
          return b;
        });

        const contractorIds = [...new Set(updatedBookings.map(b => b.contractorId).filter(Boolean))];
        const allContractors = await FireStoreService.getContractors();
        const bookedContractors = allContractors.filter(c => contractorIds.includes(c.id));

        const contractorsWithReviews = await Promise.all(
          bookedContractors.map(async (c) => {
            const reviews = await FireStoreService.getUserReviewsBF(c.id);
            return { ...c, userReviewsBF: reviews };
          })
        );

        setUserProfile({ uid: user.uid, ...prof.data });
        setBookings(updatedBookings);
        setContractors(contractorsWithReviews);
      } catch (e) {
        console.error("❌ Error loading profile/bookings:", e);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/signin");
  };

  const uploadToCloudinary = async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    fd.append("folder", "before_after");
    const res = await fetch(CLOUDINARY_API_URL, { method: "POST", body: fd });
    const data = await res.json();
    if (!data.secure_url) throw new Error("Upload failed");
    return data.secure_url;
  };

  const handleUploadFullReview = async () => {
    if (!selectedContractorId || !reviewText.trim() || !beforeFile || !afterFile) {
      return alert("Select contractor, enter review and choose BOTH images");
    }
    try {
      const beforeURL = await uploadToCloudinary(beforeFile);
      const afterURL  = await uploadToCloudinary(afterFile);

      await FireStoreService.addUserReviewBF({
        contractorId: selectedContractorId,
        userId: userProfile.uid,
        userName: userProfile.name,
        serviceName: "Service",
        reviewText,
        starRating: 5,
        beforeImageURL: beforeURL,
        afterImageURL: afterURL,
      });

      const refreshed = [];
      for (let c of contractors) {
        const res = await FireStoreService.getContractorById(c.id);
        const reviews = await FireStoreService.getUserReviewsBF(c.id);
        if (res.success && res.data) {
          refreshed.push({ id: c.id, ...res.data, userReviewsBF: reviews });
        }
      }
      setContractors(refreshed);
      setBeforeFile(null);
      setAfterFile(null);
      setReviewText("");
      setSelectedContractorId("");
      alert("✅ Review + Images uploaded successfully!");
    } catch (e) {
      console.error("❌ Upload error:", e);
      alert("Upload failed. Check console.");
    }
  };

  if (loading) return <div className="profile-container center">Loading…</div>;
  if (!userProfile) return <div className="profile-container center">Please sign in.</div>;

  return (
    <div>
      <Header />
      <div className="admin-dashboard">
        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
          <button className="sidebar-toggle mani-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FaBars />
          </button>
          <ul className="menu">
            <li className={activeMenu==="profile" ? "active":""} onClick={()=>setActiveMenu("profile")}>
              <FaUser/><span>Profile</span>
            </li>
            <li className={activeMenu==="bookings" ? "active":""} onClick={()=>setActiveMenu("bookings")}>
              <FaBook/><span>Bookings</span>
            </li>
            <li className={activeMenu==="reviews" ? "active":""} onClick={()=>setActiveMenu("reviews")}>
              <FaStar/><span>Reviews</span>
            </li>
          </ul>
        </div>

        {/* Dashboard Content */}
        <div className={`dashboard-content ${sidebarOpen ? "expanded" : "collapsed"}`}>
          {activeMenu==="profile" && (
            <div className="profile-header">
              <h2>{userProfile.name}</h2>
              <p>{userProfile.email}</p>
              {userProfile.phone && <p>Phone: {userProfile.phone}</p>}
              {userProfile.city && <p>City: {userProfile.city}</p>}
              <p>Role: {userProfile.role}</p>
              <div className="center-btn">
                <button className="mani-btn" onClick={handleLogout} style={{marginRight:'10px'}}>Logout</button>
                <button className="mani-btn" onClick={()=>navigate("/main")}>Back to Home</button>
              </div>
            </div>
          )}

          {activeMenu==="bookings" && (
            <div className="table-container">
              <h2>My Bookings ({bookings.length})</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Service</th><th>Status</th>
                    <th>Contractor</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.name || b.category}</td>
                      <td>{b.status}</td>
                      <td>{contractors.find(c => c.id===b.contractorId)?.name || "—"}</td>
                      <td>{b.createdAt?.toDate ? b.createdAt.toDate().toLocaleString() : "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="center-btn">
                <button className="mani-btn" onClick={()=>navigate("/main")}>Back to Home</button>
              </div>
            </div>
          )}

          {activeMenu==="reviews" && (
            <div className="reviews-grid">
              {contractors.length===0 && <p>No contractors booked yet</p>}
              {contractors.map(c => (
                <div key={c.id} className="review-card">
                  <h3>{c.name}</h3>
                  <p>Skill: {c.skill}</p>
                  <p>Rating: {c.rating}</p>

                  <textarea
                    placeholder="Write your review..."
                    value={selectedContractorId===c.id ? reviewText : ""}
                    onChange={e=>{setSelectedContractorId(c.id); setReviewText(e.target.value)}}
                  />
                  <p>Before Image:</p>
                  <input type="file" onChange={e=>{setSelectedContractorId(c.id); setBeforeFile(e.target.files[0])}} />
                  <p>After Image:</p>
                  <input type="file" onChange={e=>{setSelectedContractorId(c.id); setAfterFile(e.target.files[0])}} />

                  <button className="mani-btn" onClick={handleUploadFullReview}>
                    Upload Review + Images
                  </button>

                  <div>
                    <h4>Previous Reviews:</h4>
                    {(c.userReviewsBF || []).map((r,i)=>(
                      <div key={i}>
                        <b>{r.userName}:</b> {r.reviewText}
                        {r.beforeImageURL && <span> 📷Before</span>}
                        {r.afterImageURL && <span> 📷After</span>} ⭐ {r.starRating}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
