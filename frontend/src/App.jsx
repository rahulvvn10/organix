import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useOutletContext
} from "react-router-dom";
import { useDispatch } from "react-redux";

import { checkAuth } from "./features/auth/authSlice";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import DocumentChat from "./pages/DocumentChat";
import Assistant from "./pages/Assistant";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import Reminders from "./pages/Reminder";
import Profile from "./pages/Profile";

function WorkspaceLayout() {
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("organix-theme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem("organix-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <div className={`app-layout ${darkMode ? "dark" : ""}`}>
      <Sidebar />
      <main className="main-area">
        <Topbar />
        <div className="page-content">
          <Outlet context={{ darkMode, setDarkMode }} />
        </div>
      </main>
    </div>
  );
}

function SettingsWrapper() {
  const { darkMode, setDarkMode } = useOutletContext();
  return <Settings darkMode={darkMode} setDarkMode={setDarkMode} />;
}

function AppRoutes() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/document-chat" element={<DocumentChat />} />
          <Route path="/settings" element={<SettingsWrapper />} />
         <Route path="/assistant" element={<Assistant />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}