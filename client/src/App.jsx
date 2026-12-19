
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import CreateOuting from "./pages/CreateOuting";
import JoinOuting from "./pages/JoinOuting";
import BudgetSetup from "./pages/BudgetSetup";
import OutingDetails from "./pages/OutingDetails";
import Expenses from "./pages/Expenses";
import Settlement from "./pages/Settlement";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/create-outing" element={<CreateOuting />} />
        <Route path="/join-outing" element={<JoinOuting />} />
        <Route path="/budget/:outingId" element={<BudgetSetup />} />
        <Route path="/outing/:outingId" element={<OutingDetails />} />
        <Route path="/expenses/:outingId" element={<Expenses />} />
        <Route path="/settlement/:outingId" element={<Settlement />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
