
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Users,
  MapPin,
  ArrowUpRight,
  CalendarDays,
  LoaderCircle,
  LogOut,
  Copy,
  Check,
  UserRound,
  Wallet,
} from "lucide-react";

import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [outings, setOutings] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState("");

  // FETCH USER AND OUTINGS
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [userResponse, outingsResponse] = await Promise.all([
          API.get("/auth/me"),
          API.get("/outings"),
        ]);

        setUser(userResponse.data.user);
        setOutings(outingsResponse.data.outings || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your dashboard. Please log in again."
        );

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // COPY INVITE CODE
  const handleCopy = async (code, outingId) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(outingId);

      setTimeout(() => {
        setCopiedId((current) =>
          current === outingId ? "" : current
        );
      }, 2000);
    } catch {
      setError("Unable to copy invite code. Please copy it manually.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] px-6 py-8 md:px-12">

      {/* NAVBAR */}
      <nav className="flex justify-between items-center mb-16">
        <Link to="/" className="text-3xl font-bold">
          B<span className="text-[#988686]">.</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">

          {/* LOGGED-IN USER */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#5C4E4E] flex items-center justify-center">
              <UserRound size={20} className="text-[#D1D0D0]" />
            </div>

            <div>
              <p className="text-[10px] text-[#988686] font-bold tracking-widest">
                LOGGED IN AS
              </p>

              <p className="font-bold text-sm md:text-base">
                {user?.name || "Loading..."}
              </p>
            </div>
          </div>

          {/* LOGOUT */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 border border-[#5C4E4E] px-3 md:px-5 py-2 rounded-full text-xs md:text-sm hover:bg-[#5C4E4E] transition"
          >
            <LogOut size={16} />
            LOG OUT
          </button>
        </div>
      </nav>

      {/* WELCOME SECTION */}
      <section className="mb-12">
        <p className="text-[#988686] font-bold tracking-widest text-sm mb-3">
          YOUR ADVENTURE HUB
        </p>

        <h1 className="text-5xl md:text-7xl font-bold mb-4">
          BIG PLANS.
          <span className="block text-[#988686]">
            SMALL BUDGETS.
          </span>
        </h1>

        <p className="text-[#D1D0D0]/60 text-lg">
          Good times don't need big money. Let's make some memories.
        </p>
      </section>

      {/* ACTION CARDS */}
      <section className="grid md:grid-cols-2 gap-6 mb-16">

        {/* CREATE OUTING */}
        <Link
          to="/create-outing"
          className="bg-[#988686] text-black rounded-3xl p-8 hover:scale-[1.02] transition"
        >
          <Plus size={35} />

          <h2 className="text-3xl font-bold mt-8 mb-2">
            PLAN SOMETHING
          </h2>

          <p>
            Start a new adventure with your gang.
          </p>

          <ArrowUpRight className="mt-6" />
        </Link>

        {/* JOIN OUTING */}
        <Link
          to="/join-outing"
          className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-8 hover:scale-[1.02] transition"
        >
          <Users size={35} className="text-[#988686]" />

          <h2 className="text-3xl font-bold mt-8 mb-2">
            JOIN YOUR GANG
          </h2>

          <p>
            Got an invite code? Join your friends' plans.
          </p>

          <ArrowUpRight className="mt-6 text-[#988686]" />
        </Link>

      </section>

      {/* YOUR OUTINGS */}
      <section>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold">
            YOUR OUTINGS
          </h2>

          <span className="text-sm text-[#988686]">
            ALL ADVENTURES
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex items-center gap-3 text-[#988686] py-10">
            <LoaderCircle className="animate-spin" />
            Loading your adventures...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="border border-red-500/30 bg-red-500/10 rounded-3xl p-8 text-red-400">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && outings.length === 0 && (
          <div className="border border-dashed border-[#5C4E4E] rounded-3xl p-12 text-center">
            <MapPin
              size={35}
              className="mx-auto text-[#988686] mb-4"
            />

            <h3 className="text-xl font-bold mb-2">
              NOTHING PLANNED YET?
            </h3>

            <p className="text-[#D1D0D0]/50">
              Your next unforgettable outing starts with one click.
            </p>
          </div>
        )}

        {/* OUTING CARDS */}
        {!loading && !error && outings.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

            {outings.map((outing) => (
              <div
                key={outing._id}
                className="bg-[#1a1a1a] border border-[#5C4E4E] rounded-3xl p-6 hover:border-[#988686] transition"
              >
                <MapPin className="text-[#988686] mb-4" />

                <h3 className="text-2xl font-bold mb-2">
                  {outing.title}
                </h3>

                <p className="text-[#D1D0D0]/60 mb-4">
                  {outing.city}
                </p>

                <div className="flex items-center gap-2 text-sm text-[#988686] mb-4">
                  <CalendarDays size={16} />

                  {outing.date
                    ? new Date(outing.date).toLocaleDateString()
                    : "Date not set"}
                </div>

                <span className="inline-block text-xs uppercase tracking-wider bg-[#5C4E4E]/40 px-3 py-2 rounded-full mb-5">
                  {outing.status}
                </span>

                {/* INVITE CODE */}
                <div className="border border-[#5C4E4E] rounded-2xl p-4 mt-2">
                  <p className="text-xs text-[#988686] font-bold tracking-widest mb-2">
                    SHARE WITH YOUR GANG
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xl font-bold tracking-widest break-all">
                      {outing.inviteCode || "CODE UNAVAILABLE"}
                    </span>

                    {outing.inviteCode && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(outing.inviteCode, outing._id)
                        }
                        className="flex items-center gap-2 bg-[#988686] text-black px-3 py-2 rounded-xl text-sm font-bold hover:bg-[#D1D0D0] transition shrink-0"
                      >
                        {copiedId === outing._id ? (
                          <>
                            <Check size={16} />
                            COPIED
                          </>
                        ) : (
                          <>
                            <Copy size={16} />
                            COPY
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* SET MY BUDGET */}
                <Link
                  to={`/budget/${outing._id}`}
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-[#988686] text-black font-bold py-4 rounded-2xl hover:bg-[#D1D0D0] transition"
                >
                  <Wallet size={18} />
                  SET MY BUDGET
                  <ArrowUpRight size={18} />
                </Link>

                {/* VIEW OUTING & AI PLANS */}
                <Link
                  to={`/outing/${outing._id}`}
                  className="mt-3 w-full flex items-center justify-center gap-2 border border-[#988686] text-[#D1D0D0] font-bold py-4 rounded-2xl hover:bg-[#5C4E4E] transition"
                >
                  VIEW OUTING & AI PLANS
                  <ArrowUpRight size={18} />
                </Link>

              </div>
            ))}

          </div>
        )}

      </section>
    </div>
  );
}

export default Dashboard;
