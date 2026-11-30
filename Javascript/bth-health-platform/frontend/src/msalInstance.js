// src/msalInstance.js
import { PublicClientApplication } from "@azure/msal-browser";

const msalInstance = new PublicClientApplication({
  auth: {
    clientId: import.meta.env.REACT_APP_MSAL_CLIENT_ID || "185a72d2-cb55-4dec-ad0f-76271e3d0fd7",
    authority: "https://login.microsoftonline.com/common/",
    redirectUri: import.meta.env.REACT_APP_MSAL_REDIRECT_URI || window.location.origin
  }
});


export default msalInstance;