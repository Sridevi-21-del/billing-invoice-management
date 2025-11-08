import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { PageLayout } from "./components/PageLayout";
import SignInButton from "./components/SignInButton";
import SignOutButton from "./components/SignOutButton";
import Clients from "./components/Clients";
import Invoices from "./components/Invoices";
import Payments from "./components/Payments";
import Dashboard from './components/Dashboard';

function App() {
  return (
    <PageLayout>
      <AuthenticatedTemplate>
        <BrowserRouter>
          <nav className="navbar navbar-expand-lg navbar-light bg-light">
            <div className="container-fluid">
              <Link className="navbar-brand" to="/dashboard">Billing Invoice Management</Link>
              <div className="collapse navbar-collapse">
                <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                  <li className="nav-item">
                    <Link className="nav-link" to="/dashboard">Dashboard</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/clients">Clients</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/invoices">Invoices</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="nav-link" to="/payments">Payments</Link>
                  </li>
                </ul>
                <SignOutButton />
              </div>
            </div>
          </nav>
          <div className="container mt-4">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/payments" element={<Payments />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthenticatedTemplate>
      <UnauthenticatedTemplate>
        <p>You are not signed in! Please sign in.</p>
        <SignInButton />
      </UnauthenticatedTemplate>
    </PageLayout>
  );
}

export default App;
