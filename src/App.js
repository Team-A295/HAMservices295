import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LandingPage from "./components/LandingPage";
import MainPage from "./components/Mainpage";
import Services from "./components/Services";
import Settings from "./components/Settings";
import About from "./components/About";
import Help from "./components/Help";
import Cleaning from "./components/Cleaning";
import Repairs from "./components/Repairs";
import Installations from "./components/Installations";
import Painting from "./components/Painting";
import PackersAndMovers from "./components/PackersAndMovers";
import UserDashboard from "./components/UserDashbaord";
import Profile from "./components/Profile";
import Signup from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import AllContractors from "./components/AllContractors";
import ContractorsDetails from "./components/ContractorsDetails";
import AdminDashboard from "./components/AdminDashabord";
import Reviews from "./components/Reviews";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/services" element={<Services />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/usermanidashbaord" element={<UserDashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/cleaning" element={<Cleaning />} />
        <Route path="/repairs" element={<Repairs />} />
        <Route path="/installations" element={<Installations />} />
        <Route path="/painting" element={<Painting />} />
        <Route path="/packersandmovers" element={<PackersAndMovers />} />
        <Route path="/contractors" element={<AllContractors />} />
        <Route path="/contractor/:id" element={<ContractorsDetails />} />
        <Route path="/admanidashbaord" element={<AdminDashboard />} />
        <Route path="/reviews" element={<Reviews />} />
      </Routes>
    </Router>
  );
}

export default App;
