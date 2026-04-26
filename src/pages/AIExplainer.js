import { useState } from 'react';
import API from '../utils/api';
import './AIExplainer.css';

export default function AIExplainer() {
  const [reportText, setReportText] = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExplain = async () => {
    if (!reportText.trim()) return;
    setLoading(true); setError(''); setExplanation('');
    try {
      const res = await API.post('/ai/explain', { reportText });
      setExplanation(res.data.explanation);
    } catch (err) {
      setError(err.response?.data?.message || 'AI explanation failed. Please check your API key.');
    } finally { setLoading(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>AI Report Explainer</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>
          Paste your medical report text and get a simple explanation
        </p>
      </div>

      <div className="ai-layout">
        <div className="ai-input-section">
          <div className="card">
            <h3 className="card-title">Paste Your Report</h3>
            <textarea
              className="input ai-textarea"
              placeholder="Paste the text from your blood test, lab report, or any medical document here...

Example:
Haemoglobin: 10.2 g/dL (Normal: 12-16)
WBC Count: 11,500 /μL (Normal: 4,000-11,000)
Platelets: 1,50,000 /μL (Normal: 1,50,000-4,00,000)"
              value={reportText}
              onChange={e => setReportText(e.target.value)}
              rows={12}
            />
            <button
              className="btn btn-primary ai-btn"
              onClick={handleExplain}
              disabled={loading || !reportText.trim()}
            >
              {loading ? (
                <span className="ai-loading">
                  <span className="ai-dot" />
                  <span className="ai-dot" />
                  <span className="ai-dot" />
                  Analyzing report...
                </span>
              ) : '◎ Explain This Report'}
            </button>
          </div>
        </div>

        <div className="ai-output-section">
          {!explanation && !error && !loading && (
            <div className="ai-placeholder card">
              <div className="ai-placeholder-icon">◎</div>
              <h3>AI will explain your report here</h3>
              <p>Paste your report text on the left and click "Explain This Report"</p>
              <div className="ai-features">
                <div className="ai-feature">✓ Explains medical terms in simple language</div>
                <div className="ai-feature">✓ Highlights abnormal values</div>
                <div className="ai-feature">✓ Tells you if you should see a doctor urgently</div>
                <div className="ai-feature">✓ Works with any type of medical report</div>
              </div>
            </div>
          )}

          {loading && (
            <div className="ai-placeholder card">
              <div className="ai-thinking">
                <div className="thinking-ring" />
                <p>AI is reading your report...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="card ai-error">
              <div style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '0.5rem' }}>⚠️ Error</div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{error}</p>
            </div>
          )}

          {explanation && (
            <div className="card ai-result">
              <div className="ai-result-header">
                <span className="badge badge-green">✓ AI Explanation Ready</span>
              </div>
              <div className="ai-explanation">
                {explanation.split('\n').map((line, i) => (
                  line.trim() ? <p key={i} className="ai-line">{line}</p> : <br key={i} />
                ))}
              </div>
              <div className="ai-disclaimer">
                ⚕️ This is an AI-generated explanation for informational purposes only. Always consult a qualified doctor for medical advice.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
