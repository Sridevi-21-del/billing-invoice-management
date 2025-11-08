import { Configuration, PublicClientApplication } from "@azure/msal-browser";

export const msalConfig: Configuration = {
  auth: {
    clientId: "7882835e-40f6-4320-8a38-ea4abb94f076", // This is the Application (client) ID from the app registration
    authority: "https://login.microsoftonline.com/2a1faad4-9eca-47ed-b116-6193a592b1f0", // This is the authority URL for your B2C tenant
    redirectUri: "http://localhost:3000", // This is your redirect URI
    // IMPORTANT: Replace these placeholders with your actual Azure AD B2C configuration details.
  },
  cache: {
    cacheLocation: "sessionStorage", // This configures where your cache will be stored
    storeAuthStateInCookie: false, // Set this to true if you want to store authentication state in cookies
  },
};

export const loginRequest = {
  scopes: ["openid", "profile", "User.Read"],
};

export const msalInstance = new PublicClientApplication(msalConfig);
