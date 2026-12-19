
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, LockKeyhole, CheckCircle } from "lucide-react";
import API from "../services/api";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await API.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reset password. Your link may have expired."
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
          <LockKeyhole size={30} className="text-[#988686]" />
        </div>

        <h1 className="text-5xl font-bold mb-3">
          NEW
          <span className="block text-[#988686]">
            PASSWORD.
          </span>
        </h1>

        <p className="text-[#D1D0D0]/60 mb-8">
          Almost there! Create a new password to get back to your adventures.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2">
              New password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              minLength={6}
              required
              autoComplete="new-password"
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          <div>
            <label className="block mb-2">
              Confirm new password
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              minLength={6}
              required
              autoComplete="new-password"
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686]"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm">
              {error}
            </p>
          )}

          {success && (
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || Boolean(success)}
            className="w-full bg-[#988686] text-black font-bold p-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50"
          >
            {loading ? "UPDATING..." : "RESET PASSWORD ↗"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default ResetPassword;
