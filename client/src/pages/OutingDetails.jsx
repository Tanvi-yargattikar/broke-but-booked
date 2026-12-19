
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Wallet,
  MapPin,
  CalendarDays,
  LoaderCircle,
  Utensils,
  Bus,
  RefreshCw,
  Trophy,
  Vote,
  Crown,
  CheckCircle2,
  Receipt,
  Lock,
  AlertCircle,
} from "lucide-react";

import API from "../services/api";

function OutingDetails() {
  const { outingId } = useParams();

  const [outing, setOuting] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [affordability, setAffordability] = useState(null);
  const [plans, setPlans] = useState([]);
  const [lockedPlan, setLockedPlan] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [votingPlanId, setVotingPlanId] = useState(null);
  const [lockingPlan, setLockingPlan] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH ALL PAGE DATA
  const fetchDetails = useCallback(async () => {
    const [
      outingResponse,
      budgetResponse,
      plansResponse,
      userResponse,
    ] = await Promise.all([
      API.get("/outings"),
      API.get(`/budgets/${outingId}/group-affordability`),
      API.get(`/plans/${outingId}/results`),
      API.get("/auth/me"),
    ]);

    const currentOuting = (
      outingResponse.data.outings || []
    ).find((item) => item._id === outingId);

    setOuting(currentOuting || null);
    setCurrentUser(userResponse.data.user);

    setAffordability({
      groupAffordability: budgetResponse.data.groupAffordability,
      submittedCount: budgetResponse.data.submittedCount || 0,
    });

    setPlans(plansResponse.data.results || []);
    setLockedPlan(plansResponse.data.lockedPlan || null);
  }, [outingId]);

  // INITIAL LOAD
  useEffect(() => {
    const loadPage = async () => {
      try {
        setError("");
        await fetchDetails();
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load outing details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, [fetchDetails]);

  // RANK PLANS BY VOTES
  const rankedPlans = useMemo(() => {
    return [...plans].sort(
      (a, b) => (b.voteCount || 0) - (a.voteCount || 0)
    );
  }, [plans]);

  const totalVotes = rankedPlans.reduce(
    (total, plan) => total + (plan.voteCount || 0),
    0
  );

  const leadingPlan =
    rankedPlans.length > 0 ? rankedPlans[0] : null;

  const hasVotes =
    leadingPlan && (leadingPlan.voteCount || 0) > 0;

  const isTie =
    rankedPlans.length > 1 &&
    hasVotes &&
    (leadingPlan.voteCount || 0) ===
      (rankedPlans[1].voteCount || 0);

  const isOpen = outing?.status === "open";

  const isLocked =
    outing?.status === "locked" ||
    outing?.status === "completed";

  // CHECK OUTING CREATOR
  const creatorId =
    outing?.creator?._id || outing?.creator;

  const isCreator =
    currentUser?._id &&
    String(creatorId) === String(currentUser._id);

  const groupBudget = affordability?.groupAffordability;
  const submittedCount = affordability?.submittedCount || 0;

  // REFRESH
  const handleRefresh = async () => {
    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      await fetchDetails();
      setSuccess("Plans and voting results are up to date.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to refresh plans."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // GENERATE AI PLANS
  const handleGeneratePlans = async () => {
    setGenerating(true);
    setError("");
    setSuccess("");

    try {
      await API.post(`/plans/${outingId}/generate`);
      await fetchDetails();

      setSuccess("Your new AI outing plans are ready!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate plans."
      );
    } finally {
      setGenerating(false);
    }
  };

  // VOTE FOR A PLAN
  const handleVote = async (planId) => {
    setVotingPlanId(planId);
    setError("");
    setSuccess("");

    try {
      const response = await API.post(
        `/plans/${planId}/vote`
      );

      await fetchDetails();

      setSuccess(
        response.data.message ||
          "Your vote has been submitted!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your vote."
      );
    } finally {
      setVotingPlanId(null);
    }
  };

  // LOCK THE MAJORITY-VOTE WINNER
  const handleLockWinningPlan = async () => {
    if (!leadingPlan || !hasVotes || isTie || !isCreator) {
      return;
    }

    const confirmed = window.confirm(
      `Lock "${leadingPlan.title}" as the final outing plan? Voting will close permanently.`
    );

    if (!confirmed) return;

    setLockingPlan(true);
    setError("");
    setSuccess("");

    try {
      const response = await API.put(
        `/plans/${outingId}/lock/${leadingPlan.id}`
      );

      await fetchDetails();

      setSuccess(
        response.data.message ||
          "Your final outing plan has been locked!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to lock the final outing plan."
      );
    } finally {
      setLockingPlan(false);
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen bg-black text-[#988686] flex items-center justify-center gap-3">
        <LoaderCircle className="animate-spin" />
        Loading your outing...
      </div>
    );
  }

  // OUTING NOT FOUND
  if (!outing) {
    return (
      <div className="min-h-screen bg-black text-[#D1D0D0] flex flex-col items-center justify-center gap-4 px-6">
        <h2 className="text-2xl font-bold">
          Outing not found
        </h2>
        <Link to="/dashboard" className="text-[#988686]">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] px-5 py-8 md:px-10">
      <div className="max-w-6xl mx-auto">

        {/* NAVIGATION */}
        <div className="flex flex-wrap items-center gap-4 mb-9">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-[#988686] hover:text-white transition"
          >
            <ArrowLeft size={18} />
            Back to dashboard
          </Link>

          <Link
            to={`/expenses/${outingId}`}
            className="inline-flex items-center gap-2 bg-[#988686] text-black font-bold px-5 py-3 rounded-xl hover:bg-[#D1D0D0] transition"
          >
            <Receipt size={18} />
            VIEW TRIP EXPENSES
          </Link>
        </div>

        {/* OUTING HEADER */}
        <section className="mb-10">
          <p className="text-[#988686] font-bold tracking-widest text-sm mb-3">
            YOUR NEXT ADVENTURE
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-4">
            <h1 className="text-4xl md:text-6xl font-black text-white">
              {outing.title}
            </h1>

            <span className="text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full bg-[#5C4E4E] text-[#D1D0D0]">
              {outing.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-5 text-[#D1D0D0]/60">
            <span className="flex items-center gap-2">
              <MapPin size={17} />
              {outing.city}
            </span>

            <span className="flex items-center gap-2">
              <CalendarDays size={17} />
              {outing.date
                ? new Date(outing.date).toLocaleDateString()
                : "Date not set"}
            </span>
          </div>
        </section>

        {/* GROUP AFFORDABILITY */}
        <section className="bg-[#988686] text-black rounded-3xl p-7 md:p-9 mb-9">
          <div className="flex items-center gap-3 mb-4">
            <Wallet size={27} />
            <p className="font-bold tracking-widest text-sm">
              GROUP AFFORDABILITY
            </p>
          </div>

          <h2 className="text-4xl md:text-6xl font-black mb-3">
            {groupBudget !== null && groupBudget !== undefined
              ? `₹${Number(groupBudget).toLocaleString("en-IN")}`
              : "Waiting for budgets"}
          </h2>

          <p className="font-medium opacity-75">
            Maximum affordable budget per person
          </p>

          <div className="mt-5 pt-4 border-t border-black/20">
            <p className="text-sm font-semibold">
              {submittedCount} members have submitted their budgets.
            </p>
          </div>
        </section>

        {/* AI PLAN GENERATION */}
        <section className="bg-[#1A1A1A] border border-[#5C4E4E] rounded-3xl p-6 md:p-8 mb-9">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="text-[#988686]" size={27} />
            <h2 className="text-2xl font-black text-white">
              LET AI PLAN YOUR DAY
            </h2>
          </div>

          <p className="text-[#D1D0D0]/60 mb-6">
            We'll use your group's affordability and preferences
            to generate three budget-friendly outing ideas.
          </p>

          <button
            type="button"
            onClick={handleGeneratePlans}
            disabled={
              generating ||
              refreshing ||
              votingPlanId !== null ||
              submittedCount === 0 ||
              !isOpen
            }
            className="flex items-center justify-center gap-3 bg-[#988686] text-black font-bold px-7 py-4 rounded-2xl hover:bg-[#D1D0D0] transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {generating ? (
              <>
                <LoaderCircle className="animate-spin" size={20} />
                GENERATING PLANS...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                GENERATE AI PLANS
              </>
            )}
          </button>

          {submittedCount === 0 && (
            <p className="text-yellow-400 text-sm mt-4">
              Members must submit their budgets before generating plans.
            </p>
          )}

          {!isOpen && (
            <p className="text-yellow-400 text-sm mt-4">
              This outing is locked or completed. Plan generation and voting are disabled.
            </p>
          )}
        </section>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-2xl p-4 mb-6 flex items-center gap-3">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl p-5 mb-8">
            {error}
          </div>
        )}

        {/* PLAN JAM */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
            <div>
              <h2 className="text-3xl md:text-4xl font-black text-white">
                PLAN JAM
              </h2>
              <p className="text-sm text-[#D1D0D0]/50 mt-2">
                Big vibes. Tiny spends. Pick your favourite.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || generating || votingPlanId !== null}
              className="flex items-center justify-center gap-2 border border-[#988686] text-[#D1D0D0] px-5 py-3 rounded-xl text-sm font-bold hover:bg-[#5C4E4E] transition disabled:opacity-50"
            >
              {refreshing ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  REFRESHING...
                </>
              ) : (
                <>
                  <RefreshCw size={16} />
                  REFRESH PLANS & VOTES
                </>
              )}
            </button>
          </div>

          {/* VOTING LEADERBOARD */}
          {rankedPlans.length > 0 && (
            <section className="bg-[#1A1A1A] border border-[#5C4E4E] rounded-3xl p-6 md:p-7 mb-8">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Trophy className="text-[#988686]" size={27} />
                  <h3 className="text-xl font-black text-white">
                    VOTE LEADERBOARD
                  </h3>
                </div>

                <span className="text-sm text-[#988686] font-bold">
                  {totalVotes} TOTAL VOTES
                </span>
              </div>

              {leadingPlan && (
                <div className="bg-[#5C4E4E]/40 rounded-2xl p-5 mb-6">
                  <div className="flex items-center gap-2 text-[#988686] text-xs font-bold tracking-widest mb-3">
                    <Crown size={17} />
                    {isTie ? "TIED FOR THE LEAD" : "CURRENT LEADER"}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="text-xl font-bold text-white">
                      {leadingPlan.title}
                    </h4>

                    <span className="text-[#988686] font-bold">
                      {leadingPlan.voteCount || 0} votes
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-5">
                {rankedPlans.map((plan, index) => {
                  const voteCount = plan.voteCount || 0;
                  const percentage =
                    totalVotes > 0
                      ? (voteCount / totalVotes) * 100
                      : 0;

                  return (
                    <div key={plan.id}>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-sm font-semibold">
                          {index + 1}. {plan.title}
                        </span>

                        <span className="text-sm text-[#988686] font-bold">
                          {voteCount} votes
                        </span>
                      </div>

                      <div className="w-full h-3 bg-[#5C4E4E]/40 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#988686] rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-[#D1D0D0]/40 mt-6">
                Vote counts update when you refresh or submit a vote.
              </p>
            </section>
          )}

          {/* FINAL OUTING DECISION */}
          {rankedPlans.length > 0 && (
            <section className="bg-[#1A1A1A] border border-[#988686] rounded-3xl p-6 md:p-8 mb-9">

              {isLocked ? (
                <div className="text-center">
                  <CheckCircle2
                    size={42}
                    className="text-green-400 mx-auto mb-4"
                  />

                  <h2 className="text-2xl font-black text-white">
                    OUTING PLAN LOCKED!
                  </h2>

                  <p className="text-[#D1D0D0]/60 mt-2">
                    Your group has finalized its outing plan.
                  </p>

                  {lockedPlan && (
                    <div className="bg-[#5C4E4E]/40 rounded-xl p-4 mt-5">
                      <p className="text-xs text-[#988686] font-bold mb-2">
                        FINAL SELECTED PLAN
                      </p>
                      <h3 className="text-xl font-bold text-white">
                        {lockedPlan.title}
                      </h3>
                    </div>
                  )}

                  <Link
                    to={`/expenses/${outingId}`}
                    className="inline-flex items-center gap-2 mt-6 bg-[#988686] text-black font-bold px-6 py-3 rounded-xl hover:bg-[#D1D0D0] transition"
                  >
                    <Receipt size={18} />
                    GO TO TRIP EXPENSES
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-5">
                    <Trophy size={28} className="text-[#988686]" />
                    <h2 className="text-2xl font-black text-white">
                      FINAL OUTING DECISION
                    </h2>
                  </div>

                  {hasVotes ? (
                    <>
                      <div className="bg-[#5C4E4E]/40 rounded-2xl p-5 mb-5">
                        <p className="text-xs text-[#988686] font-bold tracking-widest mb-2">
                          {isTie
                            ? "VOTING TIE"
                            : "MAJORITY VOTE WINNER"}
                        </p>

                        <h3 className="text-xl font-bold text-white">
                          {isTie
                            ? "There is a tie between the leading plans."
                            : leadingPlan.title}
                        </h3>

                        {!isTie && (
                          <p className="text-[#D1D0D0]/60 mt-2">
                            {leadingPlan.voteCount} votes received
                          </p>
                        )}
                      </div>

                      {isCreator ? (
                        <>
                          <p className="text-sm text-[#D1D0D0]/60 mb-5">
                            Review the voting results and confirm the final
                            outing plan. Once locked, voting will close.
                          </p>

                          <button
                            type="button"
                            onClick={handleLockWinningPlan}
                            disabled={
                              lockingPlan ||
                              !hasVotes ||
                              isTie ||
                              !isOpen
                            }
                            className="w-full flex items-center justify-center gap-3 bg-[#988686] text-black font-black py-4 rounded-xl hover:bg-[#D1D0D0] transition disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {lockingPlan ? (
                              <>
                                <LoaderCircle
                                  size={20}
                                  className="animate-spin"
                                />
                                LOCKING FINAL PLAN...
                              </>
                            ) : (
                              <>
                                <Lock size={20} />
                                LOCK FINAL OUTING PLAN
                              </>
                            )}
                          </button>

                          {isTie && (
                            <p className="text-yellow-400 text-sm text-center mt-4 flex items-center justify-center gap-2">
                              <AlertCircle size={16} />
                              Resolve the tie before locking the final plan.
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-[#D1D0D0]/60">
                          Waiting for the outing creator to lock the final plan.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-[#D1D0D0]/60">
                      No votes have been submitted yet. Your group must
                      vote before a final plan can be selected.
                    </p>
                  )}
                </>
              )}
            </section>
          )}

          {/* NO PLANS */}
          {plans.length === 0 && (
            <div className="border border-dashed border-[#5C4E4E] rounded-3xl p-12 text-center">
              <Sparkles
                size={35}
                className="mx-auto text-[#988686] mb-4"
              />

              <h3 className="text-xl font-bold mb-2">
                NO PLANS YET?
              </h3>

              <p className="text-[#D1D0D0]/50">
                Let's cook up something unforgettable!
              </p>
            </div>
          )}

          {/* PLAN CARDS */}
          {rankedPlans.length > 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rankedPlans.map((plan, index) => {
                const isLeader =
                  index === 0 && (plan.voteCount || 0) > 0;

                return (
                  <div
                    key={plan.id}
                    className={`relative bg-[#1A1A1A] border rounded-3xl p-6 transition hover:border-[#988686] ${
                      isLeader
                        ? "border-[#988686]"
                        : "border-[#5C4E4E]"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-5">
                      <span className="text-xs font-bold tracking-widest text-[#988686]">
                        JAM #{index + 1}
                      </span>

                      {isLeader && (
                        <span className="flex items-center gap-1 text-xs font-bold text-[#988686]">
                          <Crown size={16} />
                          LEADING
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-3">
                      {plan.title}
                    </h3>

                    <p className="text-[#D1D0D0]/60 text-sm mb-5">
                      {plan.description}
                    </p>

                    <p className="text-3xl font-bold text-[#988686] mb-5">
                      ₹{Number(plan.estimatedCost).toLocaleString("en-IN")}
                    </p>

                    {plan.activities?.length > 0 && (
                      <div className="mb-5">
                        <p className="font-bold text-sm mb-2">
                          ACTIVITIES
                        </p>

                        {plan.activities.map((activity, i) => (
                          <p
                            key={i}
                            className="text-sm text-[#D1D0D0]/60 mb-1"
                          >
                            • {activity}
                          </p>
                        ))}
                      </div>
                    )}

                    {plan.foodSuggestions?.length > 0 && (
                      <div className="mb-5">
                        <p className="flex items-center gap-2 font-bold text-sm mb-2">
                          <Utensils size={15} />
                          FOOD
                        </p>

                        {plan.foodSuggestions.map((food, i) => (
                          <p
                            key={i}
                            className="text-sm text-[#D1D0D0]/60 mb-1"
                          >
                            • {food}
                          </p>
                        ))}
                      </div>
                    )}

                    {plan.transportSuggestion && (
                      <p className="flex items-center gap-2 text-sm text-[#D1D0D0]/60 mb-5">
                        <Bus size={16} />
                        {plan.transportSuggestion}
                      </p>
                    )}

                    {/* VOTING */}
                    <div className="border-t border-[#5C4E4E] pt-4 mt-4">
                      <div className="flex items-center justify-between mb-4">
                        <span className="flex items-center gap-2 text-sm text-[#988686] font-bold">
                          <Vote size={18} />
                          {plan.voteCount || 0} VOTES
                        </span>

                        {isLeader && (
                          <span className="text-xs text-[#988686] font-bold">
                            TOP PICK
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleVote(plan.id)}
                        disabled={
                          !isOpen ||
                          votingPlanId !== null ||
                          generating ||
                          refreshing
                        }
                        className="w-full flex items-center justify-center gap-2 bg-[#988686] text-black font-bold py-3 rounded-xl hover:bg-[#D1D0D0] transition disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {votingPlanId === plan.id ? (
                          <>
                            <LoaderCircle
                              size={18}
                              className="animate-spin"
                            />
                            SUBMITTING VOTE...
                          </>
                        ) : (
                          <>
                            <Vote size={18} />
                            VOTE FOR THIS PLAN
                          </>
                        )}
                      </button>

                      {!isOpen && (
                        <p className="text-xs text-yellow-400 mt-3 text-center">
                          Voting is closed for this outing.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default OutingDetails;
