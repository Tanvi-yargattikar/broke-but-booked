
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";
import API from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await API.post("/auth/forgot-password", {
        email,
      });

      setMessage(
        response.data.message ||
          "If an account exists, reset instructions will be sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">

        <Link
          to="/login"
          className="flex items-center gap-2 mb-10 text-[#988686] hover:text-white transition"
        >
          <ArrowLeft size={18} />
          Back to login
        </Link>

        <div className="w-16 h-16 rounded-2xl bg-[#5C4E4E]/40 flex items-center justify-center mb-7">
          <Mail size={30} className="text-[#988686]" />
        </div>

        <h1 className="text-5xl font-bold mb-3">
          FORGOT
          <span className="block text-[#988686]">
            PASSWORD?
          </span>
        </h1>

        <p className="text-[#D1D0D0]/60 mb-8">
          Happens to the best of us! Enter your registered email
          and we'll help you get back to planning.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2">
              Email address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          {message && (
            <div className="flex gap-2 items-start text-green-400 text-sm">
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          {error && (
            <p className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#988686] text-black font-bold p-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50"
          >
            {loading ? "SENDING..." : "SEND RESET LINK ↗"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default ForgotPassword;
