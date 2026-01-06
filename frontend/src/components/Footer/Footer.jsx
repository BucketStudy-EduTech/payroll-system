import React from 'react';
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaHeart, FaArrowUp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './Footer.css';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  const socialIconVariants = {
    hover: {
      scale: 1.2,
      rotate: 360,
      transition: {
        duration: 0.3
      }
    }
  };

  return (
    <motion.footer 
      className="main-footer"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={footerVariants}
    >
      <div className="footer-content">
        {/* Company Info / Logo Section */}
        <motion.div 
          className="footer-section company-info"
          variants={itemVariants}
        >
          <div className="logo-container">
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 5.5V7H9V5.5L3 7V9L5 9.5V15.5L3 16V18L9 19.5V18H15V19.5L21 18V16L19 15.5V9.5L21 9Z"/>
              </svg>
            </div>
            <div className="logo-text">
              <h4 className="company-name">PayrollPro</h4>
              <p className="company-tagline">Streamlining Your Workforce Management</p>
            </div>
          </div>
          <p className="company-description">
            Advanced payroll and attendance management system designed to simplify 
            your HR processes and enhance employee experience.
          </p>
        </motion.div>

        {/* Quick Links Section */}
        <motion.div 
          className="footer-section footer-links"
          variants={itemVariants}
        >
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/dashboard">Dashboard</a></li>
            <li><a href="/attendance">Attendance</a></li>
            <li><a href="/payslips">Payslips</a></li>
            <li><a href="/analytics">Analytics</a></li>
          </ul>
        </motion.div>

        {/* Support Section */}
        <motion.div 
          className="footer-section footer-support"
          variants={itemVariants}
        >
          <h4>Support</h4>
          <ul>
            <li><a href="/help">Help Center</a></li>
            <li><a href="/privacy">Privacy Policy</a></li>
            <li><a href="/terms">Terms of Service</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>
        </motion.div>

        {/* Contact & Social Media Section */}
        <motion.div 
          className="footer-section contact-social"
          variants={itemVariants}
        >
          <h4>Connect With Us</h4>
          <div className="contact-info">
            <p>📧 hello@payrollpro.com</p>
            <p>📞 +1 (555) 123-4567</p>
            <p>📍 123 Business Ave, Suite 100</p>
          </div>
          <div className="social-media">
            <h5>Follow Our Journey</h5>
            <div className="social-icons">
              <motion.a 
                href="https://www.facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                variants={socialIconVariants}
                whileHover="hover"
                className="facebook"
              >
                <FaFacebook />
              </motion.a>
              <motion.a 
                href="https://www.instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                variants={socialIconVariants}
                whileHover="hover"
                className="instagram"
              >
                <FaInstagram />
              </motion.a>
              <motion.a 
                href="https://www.twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                variants={socialIconVariants}
                whileHover="hover"
                className="twitter"
              >
                <FaTwitter />
              </motion.a>
              <motion.a 
                href="https://www.linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                variants={socialIconVariants}
                whileHover="hover"
                className="linkedin"
              >
                <FaLinkedin />
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer Bottom */}
      <motion.div 
        className="footer-bottom"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4 }}
      >
        <div className="footer-bottom-content">
          <p className="footer-copyright">
            © 2025 PayrollPro. Made with <FaHeart className="heart-icon" /> for better workforce management.
          </p>
          <motion.button 
            className="scroll-to-top"
            onClick={scrollToTop}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FaArrowUp />
          </motion.button>
        </div>
      </motion.div>
    </motion.footer>
  );
};

export default Footer;