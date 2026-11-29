import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <Link to="/">P2P Exchange</Link>
            </div>

            <div className="navbar-links">
                <Link to="/dashboard">Home</Link>
                {/* <Link to="/dashboard">Dashboard</Link> */}
                {/* <Link to="/profile">Profile</Link> */}
                <Link to="/connections">Connections</Link>
            </div>
        </nav>
    );
};

export default Navbar;