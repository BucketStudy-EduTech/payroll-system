import React, { useState } from "react";
import "./Forgetpass.css";

const ForgotPassword = ({ onClose }) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Password reset link sent to ${email}`);
    if (onClose) onClose(); // Close modal after submitting
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card animate-modal">
        {/* Close button */}
        <button className="close-button" onClick={onClose}>
          ✖
        </button>

        <h2>Forgot Password?</h2>
        <p>
          Enter your registered email address and we'll send you a link to reset
          your password.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className="login-button">
            Send Reset Link
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;