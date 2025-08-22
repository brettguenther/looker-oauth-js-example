import React, { useContext, useState, useEffect } from 'react';
import { LookerContext } from './LookerProvider';
import './Home.css'; // Import some basic styles

export const Home = () => {
  const { sdk, isLoggedIn, setIsLoggedIn } = useContext(LookerContext);
  const [me, setMe] = useState();
  const [queryResult, setQueryResult] = useState();
  const [queryError, setQueryError] = useState();

  useEffect(() => {
    setQueryResult(undefined); // Clear results on login/logout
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
  }, [isLoggedIn, sdk, setIsLoggedIn]);

  const handleLogin = async () => {
    // The login() method will store the code verifier and redirect to Looker
    await sdk.authSession.login();
  };

  const handleLogout = async () => {
    await sdk.authSession.logout();
    setIsLoggedIn(false); // Update the state in the context
    setMe(undefined);
    setQueryResult(undefined); // Clear query results on logout
    setQueryError(undefined);
  };

  const handleRunQuery = async () => {
    setQueryResult(undefined);
    setQueryError(undefined);
    try {
      // Note: You may need to change the model, view, and fields
      // to match what is available on your Looker instance.
      const response = await sdk.ok(
        sdk.run_inline_query({
          result_format: 'json',
          body: {
            model: 'basic_ecomm',
            view: 'basic_order_items',
            fields: [
              'basic_order_items.status',
              'basic_order_items.total_sale_price',
            ],
            limit: '10',
          },
        })
      );
      setQueryResult(response);
    } catch (error) {
      console.error('Failed to run query', error);
      setQueryError(error);
    }
  };

  const renderTable = () => {
    if (!queryResult || queryResult.length === 0) return null;

    const headers = Object.keys(queryResult[0]);

    return (
      <table>
        <thead>
          <tr>
            {headers.map((key) => (
              <th key={key}>{key.replace(/_/g, ' ').replace(/\./g, ' ')}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {queryResult.map((row, index) => (
            <tr key={index}>
              {headers.map((header) => (
                <td key={header}>{row[header]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  if (isLoggedIn) {
    return (
      <div>
        <h1>Welcome, {me?.display_name}</h1>
        <p>You are logged in and can now make API calls.</p>
        <button onClick={handleRunQuery}>Run Inline Query</button>
        <button onClick={handleLogout}>Logout</button>

        {queryError && (
          <p style={{ color: 'red' }}>Error running query: {queryError.message}</p>
        )}
        {renderTable()}
      </div>
    );
  }

  return (
    <div>
      <h1>Looker CORS OAuth Simple</h1>
      <p>Click the button to log in to Looker.</p>
      <button onClick={handleLogin}>Login to Looker</button>
    </div>
  );
};