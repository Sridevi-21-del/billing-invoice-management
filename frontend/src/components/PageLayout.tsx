import React from "react";
import { useIsAuthenticated } from "@azure/msal-react";

interface PageLayoutProps {
  children: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = (props) => {
  const isAuthenticated = useIsAuthenticated();

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <a className="navbar-brand" href="/">MSAL React App</a>
        {isAuthenticated ? <a className="nav-link" href="/profile">Profile</a> : null}
      </nav>
      <br />
      <br />
      {props.children}
    </>
  );
};
