
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Wallet,
  Sparkles,
  Users,
  ArrowRight,
  CheckCircle2,
  TrendingDown
} from "lucide-react";

function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#000000] text-[#D1D0D0]">

      {/* NAVBAR */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 md:px-12">

        <a href="/" className="brand-logo">
          <span className="logo-mark">B.</span>
          <span>BROKE BUT BOOKED</span>
        </a>

        <div className="hidden items-center gap-9 md:flex">
          <a href="#how-it-works" className="nav-link">How it works</a>
          <a href="#features" className="nav-link">Features</a>
          <a href="#about" className="nav-link">About us</a>
        </div>

        <div className="flex items-center gap-3">
          <a href="/login" className="login-button">
            LOGIN
          </a>

          <a href="/register" className="nav-button">
            GET STARTED <ArrowUpRight size={17} />
          </a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:px-12 md:py-28">

        {/* LEFT CONTENT */}
        <div className="relative z-10">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#5C4E4E] px-4 py-2 text-sm"
          >
            <Sparkles size={15} className="text-[#FF704F]" />
            YOUR PLANS. YOUR PEOPLE. YOUR BUDGET.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="hero-heading"
          >
            BIG
            <br />
            PLANS.
            <br />
            <span className="accent-heading">TINY</span>
            <br />
            BUDGETS.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="hero-description"
          >
            Good trips don't need big money.
            Plan unforgettable outings with your
            favourite people, without the budget drama.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <a href="/register" className="primary-button">
              PLAN A TRIP <ArrowUpRight size={20} />
            </a>

            <a href="#how-it-works" className="secondary-button">
              HOW IT WORKS <ArrowRight size={18} />
            </a>
          </motion.div>

          <div className="mt-12 flex items-center gap-3 text-sm text-[#988686]">
            <div className="flex -space-x-2">
              {["T", "F", "A"].map((letter, index) => (
                <div
                  key={index}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-black bg-[#5C4E4E] font-bold text-white"
                >
                  {letter}
                </div>
              ))}
            </div>
            <span>Better plans. Happier wallets.</span>
          </div>
        </div>

        {/* RIGHT VISUAL */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 3 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.9 }}
          className="hero-visual"
        >

          <div className="visual-circle">
            <span className="circle-text">THE GROUP PLAN</span>

            <div className="visual-emoji">
              <Users size={105} strokeWidth={1.7} />
            </div>

            <div className="visual-caption">
              SAME GANG.
              <br />
              SMARTER PLANS.
            </div>
          </div>

          {/* FLOATING BUDGET CARD */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="floating-card budget-card"
          >
            <div className="flex items-center gap-2">
              <Wallet size={20} />
              <span>GROUP BUDGET</span>
            </div>

            <h3>₹800</h3>
            <p>YOUR LIMIT. YOUR RULES.</p>
          </motion.div>

          {/* FLOATING AI PLAN CARD */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="floating-card trip-card"
          >
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <span>AI PLANS</span>
            </div>

            <h3>3 Ideas!</h3>
            <p>Affordable plans unlocked ✨</p>
          </motion.div>

          {/* GROUP MEMBERS CARD */}
          <motion.div
            animate={{ rotate: [5, 8, 5] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="group-sticker"
          >
            <Users size={20} />
            <span>4 FRIENDS</span>
            <strong>1 PLAN</strong>
          </motion.div>

          <div className="sticker">
            LESS
            <br />
            SPENDING.
            <br />
            MORE
            <br />
            LIVING!
          </div>
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="px-6 py-24 md:px-12">

        <div className="mx-auto max-w-7xl">
          <div className="section-label">01 — THE GAME PLAN</div>

          <h2 className="section-heading">
            THREE STEPS.
            <br />
            <span className="accent-heading">ZERO DRAMA.</span>
          </h2>

          <div className="mt-14 grid gap-5 md:grid-cols-3">

            {[
              {
                number: "01",
                icon: <Users size={27} />,
                title: "GET YOUR GANG",
                description: "Create an outing and invite your favourite people."
              },
              {
                number: "02",
                icon: <Wallet size={27} />,
                title: "SET YOUR LIMIT",
                description: "Everyone privately enters their maximum budget."
              },
              {
                number: "03",
                icon: <Sparkles size={27} />,
                title: "LET AI PLAN IT",
                description: "Discover affordable plans, vote and make memories."
              }
            ].map((item, index) => (
              <motion.div
                key={item.number}
                whileHover={{ y: -8, rotate: index === 1 ? 1 : -1 }}
                className="feature-card"
              >
                <div className="flex items-center justify-between">
                  <span className="step-number">{item.number}</span>
                  <div className="feature-icon">{item.icon}</div>
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </motion.div>
            ))}

          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 pb-24 md:px-12">
        <div className="mx-auto grid max-w-7xl items-center gap-10 rounded-[30px] border border-[#5C4E4E] bg-[#151010] p-8 md:grid-cols-2 md:p-14">

          <div>
            <div className="section-label">02 — WHY BROKE BUT BOOKED?</div>

            <h2 className="section-heading text-5xl md:text-6xl">
              YOUR WALLET
              <br />
              <span className="accent-heading">SAYS THANK YOU.</span>
            </h2>

            <p className="mt-6 max-w-lg leading-7 text-[#D1D0D0]/70">
              No more endless group chats, budget confusion or awkward
              expense calculations. Plan together, decide together
              and split expenses without the headache.
            </p>

            <a href="/register" className="primary-button mt-8">
              LET'S GET BOOKED <ArrowUpRight size={19} />
            </a>
          </div>

          <div className="space-y-4">
            {[
              {
                icon: <CheckCircle2 size={22} />,
                title: "Private budget preferences",
                description: "Everyone gets to set their own spending limit."
              },
              {
                icon: <Sparkles size={22} />,
                title: "AI-powered suggestions",
                description: "Get outing ideas based on what your group can afford."
              },
              {
                icon: <TrendingDown size={22} />,
                title: "Simple expense splitting",
                description: "Keep track of expenses and who owes whom."
              }
            ].map((item) => (
              <div key={item.title} className="flex gap-4 rounded-2xl border border-[#5C4E4E] bg-black p-5">
                <div className="feature-check">{item.icon}</div>
                <div>
                  <h3 className="font-extrabold text-white">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#D1D0D0]/60">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer id="about" className="border-t border-[#5C4E4E] px-6 py-10 md:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 md:flex-row">
          <div className="brand-logo">
            <span className="logo-mark">B.</span>
            <span>BROKE BUT BOOKED</span>
          </div>

          <p className="text-sm text-[#988686]">
            Big plans. Tiny budgets. Zero excuses.
          </p>

          <p className="text-sm text-[#988686]">
            © 2026 BROKE BUT BOOKED
          </p>
        </div>
      </footer>

    </main>
  );
}

export default Home;
