
import React, { useState, useEffect, useContext } from 'react';
import { LookerContext,LookerProvider } from './LookerProvider';

const Home = () => {
    const [userInfo, setUserInfo] = useState(null);
    const [instanceUrl, setInstanceUrl] = useState('');
    const [clientId, setClientId] = useState('');
    const { sdk } = useContext(LookerContext);

    useEffect(() => {
        if (sdk) {
            const fetchUser = async () => {
                try {
                    const user = await sdk.me();
                    setUserInfo(user.value);
                } catch (error) {
                    console.error('Error fetching user:', error);
                }
            };
            fetchUser();
        }
    }, [sdk]);

    const arrayToHex = (array) => {
        return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const secureRandom = (byteCount) => {
        const array = new Uint8Array(byteCount);
        crypto.getRandomValues(array);
        return arrayToHex(array);
    };

    const sha256Hash = async (message) => {
        const msgUint8 = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
        return base64url.encode(hashBuffer);
    };

    const base64url = {
        encode: (buffer) => {
            return btoa(String.fromCharCode.apply(null, new Uint8Array(buffer)))
                .replace(/\+/g, '-')
                .replace(/\//g, '_')
                .replace(/=/g, '');
        }
    };

    const oauthLogin = async () => {
        const codeVerifier = secureRandom(32);
        const codeChallenge = await sha256Hash(codeVerifier);

        if (!instanceUrl || !clientId) {
            alert('Please enter both the Looker Instance URL and Client ID.');
            return;
        }

        const params = {
            response_type: 'code',
            client_id: clientId,
            redirect_uri: `${window.location.origin}/callback`,
            scope: 'cors_api',
            state: '1235813',
            code_challenge_method: 'S256',
            code_challenge: codeChallenge,
        };

        const url = `${instanceUrl}/auth?${new URLSearchParams(params).toString()}`;

        sessionStorage.setItem('code_verifier', codeVerifier);
        sessionStorage.setItem('instance_url', instanceUrl);
        sessionStorage.setItem('client_id', clientId);

        document.location = url;
    };

    const logout = () => {
        sessionStorage.removeItem('access_info');
        sessionStorage.removeItem('instance_url');
        sessionStorage.removeItem('client_id');
        setUserInfo(null);
        window.location.reload();
    };

    return (
        <div className="App">
            <div className="container">
                <h1>Looker OAuth Demo</h1>
                {!userInfo ? (
                    <div id="login-container">
                        <label htmlFor="instance-url">Looker Instance URL (e.g., https://instance_name.looker.com):</label>
                        <input
                            type="text"
                            id="instance-url"
                            placeholder="https://your-looker-instance.looker.com"
                            value={instanceUrl}
                            onChange={(e) => setInstanceUrl(e.target.value)}
                        />
                        <label htmlFor="client-id">Client ID:</label>
                        <input
                            type="text"
                            id="client-id"
                            placeholder="Your Looker OAuth Client ID"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                        />
                        <button onClick={oauthLogin}>Login with Looker</button>
                    </div>
                ) : (
                    <div id="info-container">
                        <h2>Welcome, {userInfo.display_name}</h2>
                        <pre>{JSON.stringify(userInfo, null, 2)}</pre>
                        <button onClick={logout}>Logout</button>
                    </div>
                )}
            </div>
        </div>
    );
};

function Login() {
    return (
        <LookerProvider>
            <Home />
        </LookerProvider>
    );
}

export default Login;