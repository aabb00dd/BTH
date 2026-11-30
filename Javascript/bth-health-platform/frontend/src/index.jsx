import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import "./css/index.css";

import Log from "./code/Login";
import msalInstance from "./msalInstance";

const App = React.lazy(() => import("./App"));
const MiniApp = React.lazy(() => import("./code/student"));

const ProtectedRoute = ({ children, employeeOnly = false }) => {
  const account = msalInstance.getActiveAccount();

  if (!account) {
    return <Navigate to="/" replace />;
  }

  const email = (account.username || "").toLowerCase();
  const isEmployee = email.endsWith("@bth.se");
  const isStudent = email.endsWith("@student.bth.se");
  if (!(isEmployee || (!employeeOnly && isStudent))) {
    return <Navigate to="/" replace />;
  }

  return children;
};


const root = ReactDOM.createRoot(document.getElementById("root"));
msalInstance.initialize().then(() => root.render(
  <React.StrictMode>
    <Router>
      <React.Suspense fallback={<p role="status">Laddar…</p>}>
        <Routes>
          <Route path="/" element={<Log />} />
          <Route path="/admin" element={
              <ProtectedRoute employeeOnly>
                <App />
              </ProtectedRoute>
            }
          />
          <Route path="/student" element={
              <ProtectedRoute>
                <MiniApp />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </React.Suspense>
    </Router>
  </React.StrictMode>
)).catch(error => {
  console.error("Could not initialize sign-in:", error);
  root.render(<p role="alert">Det gick inte att starta inloggningen.</p>);
});
