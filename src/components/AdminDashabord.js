import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaUser,
  FaBook,
  FaTools,
  FaStar,
  FaImage
} from "react-icons/fa";
import FireStoreService from "../firebasecommunicate/FireStore";
import { auth } from "../firebasecommunicate/firebase";
import "../css/Admindash.css";
import Header from "./Header";

const CLOUDINARY_UPLOAD_PRESET = "reviews_beforeafter";
const CLOUDINARY_CLOUD_NAME = "de1r4iyix";
const CLOUDINARY_API_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState(null);

  const [editingUserId, setEditingUserId] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [editingBookingId, setEditingBookingId] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [activeMenu, setActiveMenu] = useState("users");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedContractorId, setSelectedContractorId] = useState("");
  const [beforeFile, setBeforeFile] = useState(null);
  const [afterFile, setAfterFile] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState("all");

  // ⭐ New state for adding/editing reviews
  const [newReview, setNewReview] = useState({});
  const [editingReview, setEditingReview] = useState({}); // {contractorId: indexBeingEdited}
  const [editValues, setEditValues] = useState({});       // { contractorId: {comment, rating} }

  const navigate = useNavigate();

  /* ---------------------- CHECK ADMIN ROLE ---------------------- */
  useEffect(() => {
    const checkAdmin = async () => {
      if (!auth.currentUser) return navigate("/");
      const uid = auth.currentUser.uid;
      try {
        const { success, role } = await FireStoreService.getUserRole(uid);
        if (!success || role !== "admin") {
          alert("Access denied. Admins only.");
          return navigate("/");
        }
        setCurrentUserRole(role);
      } catch (err) {
        console.error(err);
        navigate("/");
      }
    };
    checkAdmin();
  }, [navigate]);

  /* ---------------------- FETCH USERS ---------------------- */
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const allUsers = await FireStoreService.getAllUsers();
        setUsers(allUsers);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  /* ---------------------- FETCH BOOKINGS ---------------------- */
  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      try {
        const allBookings = [];
        for (const user of users) {
          const userBookings = await FireStoreService.getUserBookings(user.uid);
          allBookings.push(
            ...userBookings.map(b => ({
              ...b,
              userEmail: user.email,
              userId: user.uid
            }))
          );
        }
        setBookings(allBookings);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (users.length) fetchBookings();
  }, [users]);

  /* ---------------------- FETCH CONTRACTORS ---------------------- */
  const loadContractors = async () => {
    setLoading(true);
    try {
      const allContractors = await FireStoreService.getContractors();
      setContractors(allContractors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadContractors(); }, []);

  /* ---------------------- FILTERS ---------------------- */
  const filteredBookings = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return bookings.filter(
      (b) =>
        b.name?.toLowerCase().includes(search) ||
        b.userEmail?.toLowerCase().includes(search) ||
        b.status?.toLowerCase().includes(search)
    );
  }, [bookings, searchTerm]);

  const filteredContractors = useMemo(() => {
    if (selectedCategory === "all") return contractors;
    return contractors.filter(c => c.category === selectedCategory);
  }, [contractors, selectedCategory]);

  const categories = useMemo(() => {
    const set = new Set(contractors.map(c => c.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [contractors]);

  /* ---------------------- UPDATE USER ROLE ---------------------- */
  const handleUpdateUserRole = async () => {
    if (!editingUserId || !newRole) return;
    try {
      await FireStoreService.updateUserRole(editingUserId, newRole);
      setUsers(prev => prev.map(u => u.uid === editingUserId ? { ...u, role: newRole } : u));
      setEditingUserId(null);
      setNewRole("");
    } catch (err) {
      console.error(err);
      alert("Failed to update role");
    }
  };

  /* ---------------------- UPDATE BOOKING STATUS ---------------------- */
  const handleUpdateBookingStatus = async () => {
    if (!editingBookingId || !newStatus) return;
    try {
      const booking = bookings.find(b => b.id === editingBookingId);
      if (!booking) return;
      await FireStoreService.updateBookingStatus(booking.id, booking.userId, newStatus);
      setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: newStatus } : b));
      setEditingBookingId(null);
      setNewStatus("");
    } catch (err) {
      console.error(err);
      alert("Failed to update booking status");
    }
  };

  /* ---------------------- DELETE USER & BOOKING ---------------------- */
  const handleDeleteUser = async (uid) => {
    if (!window.confirm("Delete this user document? This cannot be undone.")) return;
    try {
      await FireStoreService.deleteUser(uid);
      setUsers(prev => prev.filter(u => u.uid !== uid));
    } catch (err) {
      console.error(err);
      alert("Failed to delete user");
    }
  };

  const handleDeleteBooking = async (bookingId, userId) => {
    if (!window.confirm("Delete this booking?")) return;
    try {
      await FireStoreService.deleteBooking(bookingId, userId);
      setBookings(prev => prev.filter(b => b.id !== bookingId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete booking");
    }
  };

  /* ---------------------- CLOUDINARY UPLOAD ---------------------- */
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "before_after");
    const response = await fetch(CLOUDINARY_API_URL, { method: "POST", body: formData });
    const data = await response.json();
    return data.secure_url;
  };

  const handleUploadImage = async (type) => {
    if (!selectedContractorId) return alert("Select a contractor first");
    const file = type === "before" ? beforeFile : afterFile;
    if (!file) return alert(`Select ${type} image`);
    try {
      const url = await uploadToCloudinary(file);
      await FireStoreService.updateContractor(selectedContractorId, { [`${type}Image`]: url });
      alert(`${type} image uploaded!`);
      setBeforeFile(null);
      setAfterFile(null);
      loadContractors();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  /* ---------------------- REVIEWS: Add / Edit ---------------------- */
  const handleAddReview = async (cid) => {
    const { comment, rating } = newReview[cid] || {};
    if (!comment || !rating) return alert("Enter comment and rating");
    await FireStoreService.addContractorReview(cid, { comment, rating: Number(rating) });
    setNewReview(prev => ({ ...prev, [cid]: { comment: "", rating: "" } }));
    loadContractors();
  };

  const handleStartEditReview = (cid, i, review) => {
    setEditingReview({ ...editingReview, [cid]: i });
    setEditValues({ ...editValues, [cid]: { comment: review.comment, rating: review.rating } });
  };

  const handleSaveEditReview = async (cid, oldReview) => {
    const { comment, rating } = editValues[cid] || {};
    if (!comment || !rating) return alert("Enter comment and rating");
    // update by removing old & adding new
    await FireStoreService.deleteContractorReview(cid, oldReview);
    await FireStoreService.addContractorReview(cid, { comment, rating: Number(rating) });
    setEditingReview(prev => ({ ...prev, [cid]: null }));
    loadContractors();
  };

  const formatDate = (ts) => {
    if (!ts) return "N/A";
    try {
      const date = ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
      return date.toLocaleString();
    } catch {
      return "Invalid date";
    }
  };

  if (loading || currentUserRole !== "admin") return <h1>Loading Dashboard...</h1>;

  return (
    <div>
      <Header />

      <div className="admin-dashboard">
        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
          <button
            className="sidebar-toggle mani-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>

          <ul className="menu">
            <li
              className={activeMenu === "users" ? "active" : ""}
              onClick={() => setActiveMenu("users")}
            >
              <FaUser className="menu-icon" />
              {sidebarOpen && <span className="menu-text">Users</span>}
            </li>

            <li
              className={activeMenu === "bookings" ? "active" : ""}
              onClick={() => setActiveMenu("bookings")}
            >
              <FaBook className="menu-icon" />
              {sidebarOpen && <span className="menu-text">Bookings</span>}
            </li>

            <li
              className={activeMenu === "contractors" ? "active" : ""}
              onClick={() => setActiveMenu("contractors")}
            >
              <FaTools className="menu-icon" />
              {sidebarOpen && <span className="menu-text">Contractors</span>}
            </li>

            <li
              className={activeMenu === "reviews" ? "active" : ""}
              onClick={() => setActiveMenu("reviews")}
            >
              <FaStar className="menu-icon" />
              {sidebarOpen && <span className="menu-text">Reviews</span>}
            </li>

            <li
              className={activeMenu === "beforeafter" ? "active" : ""}
              onClick={() => setActiveMenu("beforeafter")}
            >
              <FaImage className="menu-icon" />
              {sidebarOpen && <span className="menu-text">Before/After</span>}
            </li>
          </ul>
        </div>

        {/* Main Content */}
        <div className={`dashboard-content ${sidebarOpen ? "expanded" : "collapsed"}`}>
          <h1>Admin Dashboard</h1>

          {/* USERS */}
          {activeMenu === "users" && (
            <div className="table-container">
              <h2>All Users ({users.length})</h2>
              <table>
                <thead>
                  <tr>
                    <th>UID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.uid}>
                      <td>{u.uid}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        {editingUserId === u.uid ? (
                          <select value={newRole} onChange={e => setNewRole(e.target.value)}>
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        ) : u.role}
                      </td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        {editingUserId === u.uid ? (
                          <>
                            <button className="mani-btn" onClick={handleUpdateUserRole}>Save</button>
                            <button className="mani-btn" onClick={() => { setEditingUserId(null); setNewRole(""); }}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button className="mani-btn" onClick={() => { setEditingUserId(u.uid); setNewRole(u.role || "user"); }}>Edit</button>
                            <button className="mani-btn danger" onClick={() => handleDeleteUser(u.uid)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* BOOKINGS */}
          {activeMenu === "bookings" && (
            <div className="table-container">
              <h2>All Bookings ({bookings.length})</h2>
              <input className="input-admin" placeholder="Search bookings..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <table>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>User Email</th>
                    <th>Service</th>
                    <th>Status</th>
                    <th>Booking Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map(b => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{b.userEmail}</td>
                      <td>{b.name}</td>
                      <td>
                        {editingBookingId === b.id ? (
                          <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        ) : b.status}
                      </td>
                      <td>{formatDate(b.createdAt)}</td>
                      <td>
                        {editingBookingId === b.id ? (
                          <>
                            <button className="mani-btn" onClick={handleUpdateBookingStatus}>Save</button>
                            <button className="mani-btn" onClick={() => setEditingBookingId(null)}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button className="mani-btn" onClick={() => { setEditingBookingId(b.id); setNewStatus(b.status); }}>Edit</button>
                            <button className="mani-btn danger" onClick={() => handleDeleteBooking(b.id, b.userId)}>Delete</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CONTRACTORS */}
          {activeMenu === "contractors" && (
            <div className="table-container">
              <h2>All Contractors ({filteredContractors.length})</h2>
              <div style={{margin:"10px 0"}}>
                <select className="input-admin" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Before Image</th>
                    <th>After Image</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContractors.map(c => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.name}</td>
                      <td>{c.category || "N/A"}</td>
                      <td>{c.beforeImage && <img src={c.beforeImage} width={50} alt="Before" />}</td>
                      <td>{c.afterImage && <img src={c.afterImage} width={50} alt="After" />}</td>
                      <td>
                        <button className="mani-btn" onClick={async () => {
                          const updated = prompt("Update name:", c.name);
                          if (updated) await FireStoreService.updateContractor(c.id, { name: updated });
                          const refreshed = await FireStoreService.getContractors();
                          setContractors(refreshed);
                        }}>Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REVIEWS */}
          {activeMenu === "reviews" && (
            <div>
              <h2>Contractor Reviews</h2>
              <div className="reviews-filter">
                <select
                  className="input-admin"
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="reviews-grid">
                {filteredContractors.map(c => (
                  <div key={c.id} className="review-card">
                    <h3>{c.name} ({c.category})</h3>

                    {c.reviews?.length ? c.reviews.map((r, i) => (
                      <div key={i} className="review-item">
                        {editingReview[c.id] === i ? (
                          <>
                            <input
                              value={editValues[c.id]?.comment || ""}
                              onChange={e =>
                                setEditValues({
                                  ...editValues,
                                  [c.id]: { ...editValues[c.id], comment: e.target.value }
                                })
                              }
                              placeholder="Comment"
                            />
                            <input
                              type="number"
                              min="1"
                              max="5"
                              value={editValues[c.id]?.rating || ""}
                              onChange={e =>
                                setEditValues({
                                  ...editValues,
                                  [c.id]: { ...editValues[c.id], rating: e.target.value }
                                })
                              }
                              placeholder="Rating"
                            />
                            <button className="mani-btn" onClick={() => handleSaveEditReview(c.id, r)}>Save</button>
                            <button className="mani-btn" onClick={() => setEditingReview({ ...editingReview, [c.id]: null })}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <p>{r.comment} - {r.rating}⭐</p>
                            <button className="mani-btn" onClick={() => handleStartEditReview(c.id, i, r)}>Edit</button>
                          </>
                        )}
                      </div>
                    )) : <p>No reviews yet</p>}

                    <div className="add-review">
                      <h4>Add Review</h4>
                      <input
                        placeholder="Comment"
                        value={newReview[c.id]?.comment || ""}
                        onChange={e =>
                          setNewReview({
                            ...newReview,
                            [c.id]: { ...newReview[c.id], comment: e.target.value }
                          })
                        }
                      />
                      <input
                        type="number"
                        min="1"
                        max="5"
                        placeholder="Rating"
                        value={newReview[c.id]?.rating || ""}
                        onChange={e =>
                          setNewReview({
                            ...newReview,
                            [c.id]: { ...newReview[c.id], rating: e.target.value }
                          })
                        }
                      />
                      <button className="mani-btn" onClick={() => handleAddReview(c.id)}>Add</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BEFORE/AFTER IMAGES */}
          {activeMenu === "beforeafter" && (
            <div>
              <h2>Upload Before/After Images</h2>
              <select value={selectedContractorId} onChange={e => setSelectedContractorId(e.target.value)} className="input-admin">
                <option value="">--Select Contractor--</option>
                {contractors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div>
                <h4>Before Image</h4>
                <input type="file" onChange={e => setBeforeFile(e.target.files[0])} />
                <button className="mani-btn" onClick={() => handleUploadImage("before")}>Upload Before</button>
              </div>
              <div>
                <h4>After Image</h4>
                <input type="file" onChange={e => setAfterFile(e.target.files[0])} />
                <button className="mani-btn" onClick={() => handleUploadImage("after")}>Upload After</button>
              </div>
            </div>
          )}

          <div className="center-btn">
            <button className="mani-btn" onClick={() => navigate("/main")}>Back to Home</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
