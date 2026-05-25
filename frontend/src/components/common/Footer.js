import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 mt-16">
    <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <h3 className="text-white font-bold text-lg mb-4">ShopEase</h3>
        <p className="text-sm text-gray-400">Your one-stop destination for all your shopping needs.</p>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Quick Links</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/" className="hover:text-white">Home</Link></li>
          <li><Link to="/products" className="hover:text-white">Products</Link></li>
          <li><Link to="/cart" className="hover:text-white">Cart</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Account</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/profile" className="hover:text-white">My Profile</Link></li>
          <li><Link to="/orders" className="hover:text-white">My Orders</Link></li>
          <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-4">Contact</h4>
        <ul className="space-y-2 text-sm text-gray-400">
          <li>support@shopease.com</li>
          <li>+91 98765 43210</li>
          <li>Mon-Sat, 9am-6pm</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-gray-800 py-4 text-center text-sm text-gray-500">
      © 2024 ShopEase. All rights reserved.
    </div>
  </footer>
);

export default Footer;
