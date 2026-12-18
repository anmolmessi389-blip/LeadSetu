import React from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';

function App() {
  return (
    <main>
      <h1>LeadSetu</h1>
      <h2>Find trusted local services near you.</h2>
      <p>Connect with reliable service providers in your area.</p>
      <button>Explore Services</button>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
