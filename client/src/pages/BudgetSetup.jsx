
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  Sparkles,
  Bus,
  Heart,
} from "lucide-react";
import API from "../services/api";

function BudgetSetup() {
  const { outingId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    maxBudget: "",
    mood: "",
    transportPreference: "",
    activityInterests: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const moods = ["Chill", "Adventure", "Foodie", "Cultural", "Party"];

  const transports = ["Bus", "Train", "Car", "Bike", "Walking"];

  const interests = [
    "Cafes",
    "Food",
    "Sightseeing",
    "Shopping",
    "Trekking",
    "Movies",
    "Nature",
    "Photography",
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleInterest = (interest) => {
    setFormData((prev) => ({
      ...prev,
      activityInterests: prev.activityInterests.includes(interest)
        ? prev.activityInterests.filter((item) => item !== interest)
        : [...prev.activityInterests, interest],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (Number(formData.maxBudget) <= 0) {
      setError("Please enter a valid budget.");
      return;
    }

    if (!formData.mood || !formData.transportPreference) {
      setError("Please select your mood and transport preference.");
      return;
    }

    setLoading(true);

    try {
      await API.post("/budgets", {
        outingId,
        maxBudget: Number(formData.maxBudget),
        mood: formData.mood,
        transportPreference: formData.transportPreference,
        activityInterests: formData.activityInterests,
      });

      setSuccess("Your budget has been saved successfully!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your budget. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] px-6 py-10">
      <div className="max-w-3xl mx-auto">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-[#988686] mb-10 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <div className="mb-10">
          <p className="text-[#988686] text-sm font-bold tracking-widest mb-3">
            YOUR MONEY. YOUR RULES.
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            SET YOUR
            <span className="block text-[#988686]">
              LIMIT.
            </span>
          </h1>

          <p className="text-[#D1D0D0]/60">
            Be honest about your budget. We'll find a plan that works for everyone.
            Your individual budget stays private.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* BUDGET */}
          <section className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5">
              <Wallet className="text-[#988686]" size={25} />
              <h2 className="text-2xl font-bold">What's your limit?</h2>
            </div>

            <label className="block text-sm mb-3">
              Maximum budget per person
            </label>

            <div className="flex items-center gap-3 bg-black border border-[#5C4E4E] rounded-2xl px-5 py-4">
              <span className="text-3xl text-[#988686]">₹</span>

              <input
                type="number"
                name="maxBudget"
                value={formData.maxBudget}
                onChange={handleChange}
                placeholder="1000"
                min="1"
                required
                className="w-full bg-transparent text-3xl font-bold outline-none"
              />
            </div>

            <p className="text-xs text-[#D1D0D0]/40 mt-3">
              Enter the maximum amount you're comfortable spending.
            </p>
          </section>

          {/* MOOD */}
          <section className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5">
              <Heart className="text-[#988686]" size={25} />
              <h2 className="text-2xl font-bold">What's your vibe?</h2>
            </div>

            <div className="flex flex-wrap gap-3">
              {moods.map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, mood })
                  }
                  className={`px-5 py-3 rounded-full border transition ${
                    formData.mood === mood
                      ? "bg-[#988686] text-black border-[#988686]"
                      : "border-[#5C4E4E] hover:border-[#988686]"
                  }`}
                >
                  {mood}
                </button>
              ))}
            </div>
          </section>

          {/* TRANSPORT */}
          <section className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5">
              <Bus className="text-[#988686]" size={25} />
              <h2 className="text-2xl font-bold">How will you travel?</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {transports.map((transport) => (
                <button
                  key={transport}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      transportPreference: transport,
                    })
                  }
                  className={`p-4 rounded-2xl border transition ${
                    formData.transportPreference === transport
                      ? "bg-[#988686] text-black border-[#988686]"
                      : "border-[#5C4E4E] hover:border-[#988686]"
                  }`}
                >
                  {transport}
                </button>
              ))}
            </div>
          </section>

          {/* INTERESTS */}
          <section className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5">
              <Sparkles className="text-[#988686]" size={25} />
              <h2 className="text-2xl font-bold">What sounds fun?</h2>
            </div>

            <p className="text-sm text-[#D1D0D0]/50 mb-5">
              Select as many activities as you like.
            </p>

            <div className="flex flex-wrap gap-3">
              {interests.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => handleInterest(interest)}
                  className={`px-5 py-3 rounded-full border transition ${
                    formData.activityInterests.includes(interest)
                      ? "bg-[#988686] text-black border-[#988686]"
                      : "border-[#5C4E4E] hover:border-[#988686]"
                  }`}
                >
                  {formData.activityInterests.includes(interest) && "✓ "}
                  {interest}
                </button>
              ))}
            </div>
          </section>

          {/* FEEDBACK */}
          {error && (
            <p className="text-red-400 bg-red-500/10 p-4 rounded-xl">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-400 bg-green-500/10 p-4 rounded-xl">
              {success}
            </p>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#988686] text-black font-bold text-lg p-5 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-50"
          >
            {loading ? "SAVING YOUR BUDGET..." : "SAVE MY BUDGET ↗"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default BudgetSetup;
