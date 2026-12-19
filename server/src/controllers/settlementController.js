
const Outing = require("../models/Outing");
const Expense = require("../models/Expense");

// Check whether a user belongs to an outing
const checkMembership = (outing, userId) => {
  return outing.members.some(
    (member) => member.user.equals(userId)
  );
};

// CALCULATE GROUP SETTLEMENT
const getSettlement = async (req, res) => {
  try {
    const { outingId } = req.params;

    // 1. Find outing
    const outing = await Outing.findById(outingId)
      .populate("members.user", "name");

    if (!outing) {
      return res.status(404).json({
        success: false,
        message: "Outing not found."
      });
    }

    // 2. Verify membership
    if (!checkMembership(outing, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this outing."
      });
    }

    // 3. Fetch all outing expenses
    const expenses = await Expense.find({
      outing: outingId
    });

    // 4. Initialize balances
    const balances = {};

    outing.members.forEach((member) => {
      const user = member.user;

      balances[user._id.toString()] = {
        userId: user._id,
        name: user.name,
        paid: 0,
        share: 0,
        balance: 0
      };
    });

    // 5. Calculate paid amounts and individual shares
    expenses.forEach((expense) => {
      const payerId = expense.paidBy.toString();

      if (balances[payerId]) {
        balances[payerId].paid += expense.amountPaise;
      }

      const participants = expense.splitAmong.map(
        (userId) => userId.toString()
      );

      if (participants.length === 0) return;

      const baseShare = Math.floor(
        expense.amountPaise / participants.length
      );

      const remainder =
        expense.amountPaise % participants.length;

      participants.forEach((userId, index) => {
        if (balances[userId]) {
          // Distribute remaining paise without losing money
          balances[userId].share +=
            baseShare + (index < remainder ? 1 : 0);
        }
      });
    });

    // 6. Calculate net balances
    const members = Object.values(balances);

    members.forEach((member) => {
      member.balance = member.paid - member.share;
    });

    // 7. Separate creditors and debtors
    const creditors = members
      .filter((member) => member.balance > 0)
      .map((member) => ({ ...member }));

    const debtors = members
      .filter((member) => member.balance < 0)
      .map((member) => ({ ...member }));

    // 8. Calculate who owes whom
    const settlements = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debt = Math.abs(debtors[i].balance);
      const credit = creditors[j].balance;

      const amount = Math.min(debt, credit);

      settlements.push({
        from: {
          userId: debtors[i].userId,
          name: debtors[i].name
        },
        to: {
          userId: creditors[j].userId,
          name: creditors[j].name
        },
        amountPaise: amount
      });

      debtors[i].balance += amount;
      creditors[j].balance -= amount;

      if (debtors[i].balance === 0) i++;
      if (creditors[j].balance === 0) j++;
    }

    // 9. Return settlement results
    return res.status(200).json({
      success: true,
      outingId,
      totalExpensesPaise: expenses.reduce(
        (total, expense) => total + expense.amountPaise,
        0
      ),
      members: members.map((member) => ({
        userId: member.userId,
        name: member.name,
        totalPaidPaise: member.paid,
        totalSharePaise: member.share,
        netBalancePaise: member.balance
      })),
      settlements
    });

  } catch (error) {
    console.error("Settlement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate settlement."
    });
  }
};

module.exports = { getSettlement };
