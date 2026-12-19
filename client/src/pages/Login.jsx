
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, LockKeyhole, Mail } from "lucide-react";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle login submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", formData);

      localStorage.setItem("token", response.data.token);

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">

        {/* Back to Home */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 mb-10 text-[#988686] hover:text-white transition"
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-3">
            WELCOME
            <span className="block text-[#988686]">
              BACK.
            </span>
          </h1>

          <p className="text-[#D1D0D0]/60">
            Your gang and your next adventure are waiting.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block mb-2 text-sm font-semibold">
              Email address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#988686]"
              />

              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686] transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-sm text-[#988686] hover:text-white transition"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#988686]"
              />

              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686] transition"
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3">
              <p className="text-red-400 text-sm">
                {error}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#988686] text-black font-bold p-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "LOGGING IN..." : "LET'S GO ↗"}
          </button>

        </form>

        {/* Register Link */}
        <p className="text-center mt-7 text-sm text-[#D1D0D0]/60">
          New around here?{" "}
          <Link
            to="/register"
            className="text-[#988686] font-bold hover:text-white transition"
          >
            Create an account
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
