import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LookerContext } from './LookerProvider';

export const Callback = () => {
  const { sdk, setIsLoggedIn } = useContext(LookerContext);
  const navigate = useNavigate();

  useEffect(() => {
    const redeemToken = async () => {
      try {
        // On the callback page, login() will parse the auth code from the
        // URL and exchange it for an access token.
        const token = await sdk.authSession.login();
        if (token && sdk.authSession.isAuthenticated()) {
          // Update the state in the context to trigger a re-render
          setIsLoggedIn(true);
        }
        // After successful redemption, redirect to the home page
        navigate('/');
      } catch (error) {
        console.error('Failed to redeem auth code:', error);
        // On failure, ensure we are logged out and redirect home
        setIsLoggedIn(false);
        navigate('/');
      }
    };
    redeemToken();
  }, [sdk, navigate, setIsLoggedIn]);

  return <div>Loading...</div>;
};