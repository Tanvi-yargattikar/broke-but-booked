
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Plus
} from "lucide-react";
import API from "../services/api";

function CreateOuting() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    city: "",
    date: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      const response = await API.post("/outings", formData);

      navigate("/dashboard", {
        state: {
          newOuting: response.data.outing,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create outing. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-xl">

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 mb-10 text-[#FF704F] hover:text-white transition"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <p className="text-[#FF704F] text-sm font-bold tracking-widest mb-3">
          YOUR NEXT ADVENTURE STARTS HERE
        </p>

        <h1 className="text-5xl font-bold mb-4">
          PLAN
          <span className="block text-[#FF704F]">
            SOMETHING.
          </span>
        </h1>

        <p className="text-[#D1D0D0]/70 mb-8">
          Pick a destination, gather your gang and let the fun begin.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2 font-semibold">
              Outing name
            </label>

            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Saturday Squad Day"
              required
              maxLength={100}
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#FF704F] transition"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell your gang what this adventure is about..."
              rows={3}
              className="w-full p-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#FF704F] resize-none transition"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">
              Destination / City
            </label>

            <div className="relative">
              <MapPin
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF704F] pointer-events-none"
              />

              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g. Pune"
                required
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#FF704F] transition"
              />
            </div>
          </div>

          <div>
            <label className="block mb-2 font-semibold">
              Outing date
            </label>

            <div className="relative">
              <CalendarDays
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#FF704F] pointer-events-none z-10"
              />

              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
                className="date-input w-full pl-12 pr-4 py-4 rounded-2xl bg-[#1a1a1a] border border-[#5C4E4E] outline-none focus:border-[#FF704F] transition"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-[#FF704F] text-black font-bold p-4 rounded-2xl hover:bg-[#FF8A70] transition disabled:opacity-50"
          >
            <Plus size={20} />
            {loading ? "CREATING OUTING..." : "CREATE MY OUTING ↗"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateOuting;
