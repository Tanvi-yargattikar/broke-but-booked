
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Wallet, LoaderCircle, ArrowRight, Receipt } from "lucide-react";
import API from "../services/api";

function Settlement() {
  const { outingId } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSettlement = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/settlements/${outingId}`);
      setData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load settlement details."
      );
    } finally {
      setLoading(false);
    }
  }, [outingId]);

  useEffect(() => {
    fetchSettlement();
  }, [fetchSettlement]);

  const formatRupees = (paise) =>
    `₹${((paise || 0) / 100).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-[#D1D0D0] flex items-center justify-center">
        <LoaderCircle className="animate-spin" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-[#D1D0D0] p-8">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={fetchSettlement} className="underline">
          Try again
        </button>
      </div>
    );
  }

  const members = data?.members || [];
  const settlements = data?.settlements || [];

  const getMemberName = (person) => {
    if (typeof person === "object" && person !== null) {
      return person.name || "Group member";
    }

    const member = members.find(
      (item) => String(item.user?._id || item.user || item._id) === String(person)
    );

    return member?.user?.name || member?.name || "Group member";
  };

  return (
    <div className="min-h-screen bg-black text-[#D1D0D0] px-6 py-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to={`/outing/${outingId}`}
          className="inline-flex items-center gap-2 text-[#988686] hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to outing
        </Link>

        <div className="mb-10">
          <p className="text-[#988686] font-bold tracking-widest text-sm mb-3">
            THE FINAL CHECK
          </p>
          <h1 className="text-4xl md:text-6xl font-black text-white">
            SETTLE UP.
          </h1>
          <p className="mt-3 text-[#D1D0D0]/70">
            No awkward calculations. Just clear balances.
          </p>
        </div>

        <div className="bg-[#5C4E4E] rounded-3xl p-7 mb-8">
          <div className="flex items-center gap-3 mb-3">
            <Wallet size={24} />
            <p className="font-bold">TOTAL GROUP EXPENSES</p>
          </div>

          <p className="text-4xl md:text-5xl font-black text-white">
            {formatRupees(data?.totalExpensesPaise)}
          </p>
        </div>

        <section className="mb-10">
          <h2 className="text-2xl font-black text-white mb-5">
            EVERYONE'S BALANCE
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {members.map((member, index) => {
              const balance = member.netBalancePaise || 0;

              return (
                <div
                  key={member._id || member.user?._id || index}
                  className="bg-[#1A1717] border border-[#5C4E4E] rounded-2xl p-6"
                >
                  <h3 className="text-lg font-bold text-white mb-4">
                    {member.user?.name || member.name || "Group member"}
                  </h3>

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[#D1D0D0]/60">Paid</span>
                    <span>{formatRupees(member.totalPaidPaise)}</span>
                  </div>

                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-[#D1D0D0]/60">Share</span>
                    <span>{formatRupees(member.totalSharePaise)}</span>
                  </div>

                  <div className="border-t border-[#5C4E4E] pt-4 flex justify-between items-center">
                    <span className="font-bold">Net balance</span>
                    <span
                      className={`font-black text-xl ${
                        balance > 0
                          ? "text-green-400"
                          : balance < 0
                          ? "text-red-400"
                          : "text-[#D1D0D0]"
                      }`}
                    >
                      {balance > 0
                        ? `+${formatRupees(balance)}`
                        : formatRupees(balance)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white mb-5">
            WHO PAYS WHOM?
          </h2>

          {settlements.length === 0 ? (
            <div className="bg-[#1A1717] rounded-2xl p-8 text-center">
              <p className="text-xl font-bold text-white">
                Everyone is settled!
              </p>
              <p className="text-[#D1D0D0]/60 mt-2">
                No pending payments between group members.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {settlements.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#1A1717] border border-[#5C4E4E] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-white font-bold">
                        {getMemberName(item.from)}
                      </p>
                      <p className="text-xs text-[#D1D0D0]/50">PAYS</p>
                    </div>

                    <ArrowRight className="text-[#988686]" />

                    <div>
                      <p className="text-white font-bold">
                        {getMemberName(item.to)}
                      </p>
                      <p className="text-xs text-[#D1D0D0]/50">RECEIVES</p>
                    </div>
                  </div>

                  <p className="text-2xl font-black text-[#988686]">
                    {formatRupees(item.amountPaise)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-10">
          <Link
            to={`/expenses/${outingId}`}
            className="inline-flex items-center gap-2 bg-[#988686] text-black font-black px-6 py-4 rounded-xl hover:bg-[#D1D0D0] transition"
          >
            <Receipt size={18} />
            VIEW EXPENSE HISTORY
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Settlement;
