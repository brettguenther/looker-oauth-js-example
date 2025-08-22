import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LookerProvider } from './LookerProvider';
import { Callback } from './Callback';
import { Home } from './Home';

function App() {
  return (
    <LookerProvider>
      <Router>
        <Routes>
          <Route path="/callback" element={<Callback />} />
          <Route path="/" element={<Home />} />
        </Routes>
      </Router>
    </LookerProvider>
  );
}

export default App;