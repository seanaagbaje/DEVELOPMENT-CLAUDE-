import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginAdmin, forgotPasswordAdmin } from "../../services/adminApi"; // <-- Import forgotPasswordAdmin
import { toast } from "react-toastify";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import { Eye, EyeOff, Mail, Key } from "lucide-react";

const AdminAuthStep = () => {
  const navigate = useNavigate();
  const { login } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- NEW STATE to manage which view is shown ---
  const [view, setView] = useState("login"); // 'login' or 'forgot'

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setError(null); // Clear error on input change
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await loginAdmin(formData);
      login(result.user, result.token);
      toast.success("Admin logged in!");
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  // --- NEW: Handler for the forgot password form ---
  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await forgotPasswordAdmin(formData.email);
      toast.success(result.message);
      setView("login"); // Switch back to login view after success
    } catch (err) {
      setError(err.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 relative overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0 hidden md:block">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/WEB%20BACKGROUND.png-OZ4OMdtxyVzgNZTsKH6DnBI8zA47Ol.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 md:hidden">
        <img
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/MOBILE%20BACKGROUND.jpg-PHaF8vfpeVmOjN6jtm4jvvI91pnyCR.jpeg"
          alt="Mobile Background"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-lg bg-black/20 backdrop-blur-2xl border border-indigo-500/50 rounded-3xl p-10 shadow-2xl">
          {view === "login" ? (
            <>
              <h2 className="text-4xl text-white font-semibold mb-6">Admin Login</h2>
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="input-auth"
                  required
                />
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="input-auth pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {error && <div className="text-red-500 text-sm font-medium">{error}</div>}
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setView("forgot")}
                    className="text-sm text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-xl py-4 rounded-lg transition-colors ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {loading ? "Processing..." : "Login"}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-4xl text-white font-semibold mb-2">Reset Password</h2>
              <p className="text-gray-300 mb-6">Enter your email to receive a reset link.</p>
              <form onSubmit={handleForgotSubmit} className="space-y-5">
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="input-auth"
                  required
                />
                {error && <div className="text-red-500 text-sm font-medium">{error}</div>}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-xl py-4 rounded-lg transition-colors ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                </button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setView("login")}
                    className="text-sm text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAuthStep;
