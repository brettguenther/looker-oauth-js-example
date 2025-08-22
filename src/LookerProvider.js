import React, { createContext, useMemo, useState, useEffect } from 'react';
import { LookerBrowserSDK } from '@looker/sdk';
import { OAuthConfigProvider } from './authUtils';

// This context will be used to provide the Looker SDK instance to your components.
export const LookerContext = createContext({
  sdk: undefined,
  isLoggedIn: false,
  setIsLoggedIn: () => {
    // This is a default, no-op function to prevent errors if a
    // component tries to use this before the provider is initialized.
  },
});

export const LookerProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const sdk = useMemo(() => {
    // Create the settings provider. It will store the settings in sessionStorage
    // so they are available on the /callback route after redirecting from Looker.
    const apiSettings = new OAuthConfigProvider({
      base_url: process.env.REACT_APP_LOOKER_API_URL,
      looker_url: process.env.REACT_APP_LOOKER_BASE_URL,
      client_id: process.env.REACT_APP_LOOKER_CLIENT_ID,
      redirect_uri: `${window.location.origin}/callback`,
    });

    // Let the SDK handle session construction by passing the settings object.
    // This will create a BrowserSession, which correctly constructs and
    // configures the OAuthSession, avoiding the TypeError.
    return LookerBrowserSDK.init40(apiSettings);
  }, []);

  // On initial load, check if the SDK is already authenticated
  useEffect(() => {
    if (sdk?.authSession.isAuthenticated()) {
      setIsLoggedIn(true);
    }
  }, [sdk]);

  const value = useMemo(
    () => ({ sdk, isLoggedIn, setIsLoggedIn }),
    [sdk, isLoggedIn]
  );

  return (
    <LookerContext.Provider value={value}>{children}</LookerContext.Provider>
  );
};
