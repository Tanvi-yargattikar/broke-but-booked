
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Ticket } from "lucide-react";
import API from "../services/api";

function JoinOuting() {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await API.post("/outings/join", {
        inviteCode: inviteCode.trim().toUpperCase(),
      });

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to join outing."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mb-10 text-[#988686] hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className="text-5xl mb-6">🫂</div>

        <p className="text-[#988686] text-sm font-bold tracking-widest mb-3">
          THE MORE, THE MERRIER
        </p>

        <h1 className="text-5xl font-bold mb-4">
          GOT AN
          <span className="block text-[#988686]">INVITE?</span>
        </h1>

        <p className="text-[#D1D0D0]/60 mb-8">
          Enter the invite code your friend shared and join the adventure.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block font-semibold">
            Your invite code
          </label>

          <div className="relative">
            <Ticket
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#988686]"
            />

            <input
              value={inviteCode}
              onChange={(e) =>
                setInviteCode(e.target.value.toUpperCase())
              }
              placeholder="E.G. ABCD1234"
              required
              maxLength={8}
              className="w-full pl-12 pr-4 py-5 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#988686] tracking-widest font-bold"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#988686] text-black font-bold p-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50"
          >
            <Users size={20} />
            {loading ? "JOINING..." : "JOIN THE GANG ↗"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default JoinOuting;
