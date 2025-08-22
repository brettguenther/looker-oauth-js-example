import React, { useContext, useState, useEffect } from 'react';
import { LookerContext } from './LookerProvider';

export const Home = () => {
  const { sdk, isLoggedIn, setIsLoggedIn } = useContext(LookerContext);
  const [me, setMe] = useState();

  useEffect(() => {
    // When the component mounts, if the user is logged in, fetch their info.
    const getUser = async () => {
      try {
        const user = await sdk.ok(sdk.me());
        setMe(user);
      } catch (e) {
        console.error('Failed to get user. Logging out.', e);
        // Token might be expired or invalid.
        // Log out to clear the session.
        await sdk.authSession.logout();
        setIsLoggedIn(false);
      }
    };
    if (isLoggedIn) {
      getUser();
    }
  }, [isLoggedIn, sdk]);

  const handleLogin = async () => {
    // The login() method will store the code verifier and redirect to Looker
    await sdk.authSession.login();
  };

  const handleLogout = async () => {
    await sdk.authSession.logout();
    setIsLoggedIn(false); // Update the state in the context
    setMe(undefined);
  };

  if (isLoggedIn) {
    return (
      <div>
        <h1>Welcome, {me?.display_name}</h1>
        <p>You are logged in and can now make API calls.</p>
        <button onClick={handleLogout}>Logout</button>
        <pre>{JSON.stringify(me, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div>
      <h1>Looker CORS OAuth</h1>
      <p>Click the button to log in to Looker.</p>
      <button onClick={handleLogin}>Login to Looker</button>
    </div>
  );
};