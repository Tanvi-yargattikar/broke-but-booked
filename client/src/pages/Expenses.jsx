
import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Wallet,
  LoaderCircle,
  Plus,
  Receipt,
  CheckCircle2,
  Calculator,
  Lock,
  ArrowRight,
} from "lucide-react";
import API from "../services/api";

function Expenses() {
  const { outingId } = useParams();

  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);
  const [outing, setOuting] = useState(null);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [splitAmong, setSplitAmong] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchExpenses = useCallback(async () => {
    const [expenseResponse, outingResponse] = await Promise.all([
      API.get(`/expenses/${outingId}`),
      API.get("/outings"),
    ]);

    setExpenses(expenseResponse.data.expenses || []);

    const currentOuting = (outingResponse.data.outings || []).find(
      (item) => item._id === outingId
    );

    setOuting(currentOuting || null);

    const outingMembers = (currentOuting?.members || []).map((member) => {
      const user = member.user || member;

      return {
        id: user._id || user,
        name: user.name || "Group member",
      };
    });

    setMembers(outingMembers);

    setSplitAmong((previous) =>
      previous.length > 0
        ? previous
        : outingMembers.map((member) => member.id)
    );
  }, [outingId]);

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        await fetchExpenses();
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load expenses."
        );
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, [fetchExpenses]);

  const handleMemberToggle = (memberId) => {
    setSplitAmong((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId]
    );
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!description.trim() || !amount || Number(amount) <= 0) {
      setError("Enter a valid description and amount.");
      return;
    }

    if (splitAmong.length === 0) {
      setError("Select at least one member.");
      return;
    }

    setSubmitting(true);

    try {
      await API.post("/expenses", {
        outingId,
        description: description.trim(),
        amount: Number(amount),
        splitAmong,
      });

      setDescription("");
      setAmount("");
      await fetchExpenses();
      setSuccess("Expense added successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add expense."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + (expense.amountPaise || 0),
    0
  );

  const isLocked = outing?.status === "locked" || outing?.status === "completed";

  const formatRupees = (paise) =>
    (paise / 100).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-[#988686] flex items-center justify-center gap-3">
        <LoaderCircle className="animate-spin" />
        Loading expenses...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] px-5 py-8 md:px-8">
      <div className="max-w-4xl mx-auto">

        {/* NAVIGATION */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to={`/outing/${outingId}`}
            className="inline-flex items-center gap-2 text-[#988686] hover:text-white transition"
          >
            <ArrowLeft size={18} />
            Back to outing
          </Link>

          <Link
            to={`/settlement/${outingId}`}
            className="inline-flex items-center gap-2 bg-[#988686] text-black font-bold px-4 py-2.5 rounded-xl hover:bg-[#D1D0D0] transition"
          >
            <Calculator size={17} />
            VIEW SETTLEMENT
          </Link>
        </div>

        {/* HEADER */}
        <div className="mb-7">
          <p className="text-[#988686] text-xs font-bold tracking-widest mb-2">
            THE GROUP CHECKBOOK
          </p>
          <h1 className="text-4xl md:text-5xl font-black text-white">
            TRIP EXPENSES.
          </h1>
          <p className="text-[#D1D0D0]/60 mt-2">
            Every expense, every split. No awkward calculations.
          </p>
        </div>

        {/* TOTAL */}
        <div className="bg-[#988686] text-black rounded-2xl p-6 mb-7">
          <p className="font-bold text-xs tracking-widest mb-2">
            TOTAL GROUP EXPENSES
          </p>
          <h2 className="text-4xl font-black">
            ₹{formatRupees(totalExpenses)}
          </h2>
          <p className="text-sm mt-2 opacity-70">
            {expenses.length} expenses recorded
          </p>
        </div>

        {/* LOCK PLAN NOTICE */}
        {!isLocked && (
          <div className="bg-[#241414] border border-red-500/30 rounded-2xl p-5 mb-7">
            <div className="flex items-start gap-3">
              <Lock className="text-red-400 mt-1 shrink-0" size={21} />
              <div>
                <h3 className="text-white font-bold text-lg">
                  Your outing plan isn't locked yet!
                </h3>
                <p className="text-[#D1D0D0]/70 text-sm mt-1 mb-4">
                  Choose the winning AI-generated plan and lock it before
                  recording group expenses.
                </p>
                <Link
                  to={`/outing/${outingId}`}
                  className="inline-flex items-center gap-2 bg-[#988686] text-black font-bold px-5 py-3 rounded-xl hover:bg-[#D1D0D0] transition"
                >
                  LOCK YOUR FINAL PLAN
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* FEEDBACK */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-5">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl p-4 mb-5 flex items-center gap-2">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* ADD EXPENSE FORM */}
        <section className="bg-[#1A1A1A] border border-[#5C4E4E] rounded-2xl p-5 md:p-7 mb-9">
          <div className="flex items-center gap-3 mb-6">
            <Plus className="text-[#988686]" size={23} />
            <h2 className="text-xl md:text-2xl font-black text-white">
              ADD AN EXPENSE
            </h2>
          </div>

          {!isLocked ? (
            <p className="text-[#D1D0D0]/50 text-sm">
              This form will become available after you lock your outing plan.
            </p>
          ) : (
            <form onSubmit={handleAddExpense} className="space-y-5">
              <div>
                <label className="block text-sm font-bold mb-2">
                  WHAT DID YOU SPEND ON?
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Eg. Lunch, Fuel, Hotel..."
                  className="w-full bg-black border border-[#5C4E4E] rounded-xl px-4 py-3 outline-none focus:border-[#988686]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">
                  AMOUNT (₹)
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-black border border-[#5C4E4E] rounded-xl px-4 py-3 outline-none focus:border-[#988686]"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold">
                    SPLIT THIS EXPENSE WITH
                  </label>
                  <span className="text-xs text-[#988686]">
                    {splitAmong.length} selected
                  </span>
                </div>

                <div className="space-y-2">
                  {members.map((member) => (
                    <label
                      key={member.id}
                      className="flex items-center gap-3 bg-black border border-[#5C4E4E] rounded-xl px-4 py-3 cursor-pointer hover:border-[#988686] transition"
                    >
                      <input
                        type="checkbox"
                        checked={splitAmong.includes(member.id)}
                        onChange={() => handleMemberToggle(member.id)}
                        className="w-4 h-4 accent-[#988686]"
                      />
                      <span className="text-sm font-semibold">
                        {member.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || members.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-[#988686] text-black font-black py-3.5 rounded-xl hover:bg-[#D1D0D0] transition disabled:opacity-40"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    ADDING EXPENSE...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    ADD EXPENSE
                  </>
                )}
              </button>
            </form>
          )}
        </section>

        {/* EXPENSE HISTORY */}
        <section>
          <div className="flex items-center gap-3 mb-5">
            <Receipt className="text-[#988686]" size={23} />
            <h2 className="text-xl md:text-2xl font-black text-white">
              EXPENSE HISTORY
            </h2>
          </div>

          {expenses.length === 0 ? (
            <div className="border border-dashed border-[#5C4E4E] rounded-2xl p-9 text-center">
              <h3 className="text-lg font-bold mb-2">
                NO EXPENSES YET
              </h3>
              <p className="text-sm text-[#D1D0D0]/50">
                Your group expenses will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => (
                <div
                  key={expense._id}
                  className="bg-[#1A1A1A] border border-[#5C4E4E] rounded-xl p-5 flex justify-between gap-4"
                >
                  <div>
                    <h3 className="font-bold text-white">
                      {expense.description}
                    </h3>
                    <p className="text-sm text-[#D1D0D0]/50 mt-1">
                      Paid by {expense.paidBy?.name || "Member"}
                    </p>
                    <p className="text-xs text-[#D1D0D0]/40 mt-1">
                      Split between {expense.splitAmong?.length || 0} members
                    </p>
                  </div>
                  <p className="text-lg font-black text-[#988686] whitespace-nowrap">
                    ₹{formatRupees(expense.amountPaise || 0)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default Expenses;