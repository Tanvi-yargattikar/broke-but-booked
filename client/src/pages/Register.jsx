
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/register", formData);

      localStorage.setItem("token", response.data.token);

      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">

        <Link to="/" className="flex items-center gap-2 mb-10 text-[#988686]">
          <ArrowLeft size={18} />
          Back to home
        </Link>

        <h1 className="text-5xl font-bold mb-3">
          LET'S GET YOU
          <span className="block text-[#988686]">BOOKED.</span>
        </h1>

        <p className="text-[#D1D0D0]/60 mb-8">
          Create your account. Your next adventure starts here.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2">Your name</label>
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="What should we call you?"
              required
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          <div>
            <label className="block mb-2">Email address</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          <div>
            <label className="block mb-2">Password</label>
            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              minLength={6}
              required
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#988686] text-black font-bold p-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT ↗"}
          </button>

        </form>

        <p className="text-center mt-7 text-sm text-[#D1D0D0]/60">
          Already have an account?{" "}
          <Link to="/login" className="text-[#988686] font-bold">
            Log in
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
