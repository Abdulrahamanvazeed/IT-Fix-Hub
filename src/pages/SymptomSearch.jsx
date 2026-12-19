import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import GuideCard from '../components/GuideCard';
import OSIcon from '../components/OSIcon';
import { getSymptoms, getAllSymptomsAcrossOS, getGuideById, getOSConfig } from '../utils/contentLoader';
import { searchSymptoms } from '../utils/search';

export default function SymptomSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const osConfig = getOSConfig();
  const validOSIds = useMemo(
    () => new Set(osConfig.operatingSystems.map(o => o.id)),
    [osConfig]
  );

  const paramOS = searchParams.get('os');
  const initialOS = paramOS && validOSIds.has(paramOS) ? paramOS : 'all';
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [selectedOS, setSelectedOS] = useState(initialOS);
  const [expandedSymptom, setExpandedSymptom] = useState(null);

  const allCrossOSSymptoms = useMemo(() => getAllSymptomsAcrossOS(), []);

  // Keep state synced when URL query parameters change externally
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setQuery(q);

    const osParam = searchParams.get('os');
    if (osParam && validOSIds.has(osParam)) {
      setSelectedOS(osParam);
    } else if (!osParam) {
      setSelectedOS('all');
    }
  }, [searchParams, validOSIds]);

  const handleSelectOS = (nextOS) => {
    setSelectedOS(nextOS);
    setExpandedSymptom(null);
    const nextParams = new URLSearchParams(searchParams);
    if (nextOS === 'all') {
      nextParams.delete('os');
    } else {
      nextParams.set('os', nextOS);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleQueryChange = (nextQ) => {
    setQuery(nextQ);
  };

  const allSymptoms = useMemo(() => {
    if (selectedOS === 'all') {
      return allCrossOSSymptoms;
    }
    return getSymptoms(selectedOS).map(s => ({ ...s, os: selectedOS }));
  }, [selectedOS, allCrossOSSymptoms]);

  // Balanced cross-platform mix when viewing All Platforms so every OS is represented
  const popularSymptoms = useMemo(() => {
    if (selectedOS !== 'all') {
      return allSymptoms.slice(0, 14);
    }
    const buckets = osConfig.operatingSystems.map(os =>
      allCrossOSSymptoms.filter(s => s.os === os.id)
    );
    const mixed = [];
    let round = 0;
    while (mixed.length < 14) {
      let added = false;
      for (const bucket of buckets) {
        if (round < bucket.length && mixed.length < 14) {
          mixed.push(bucket[round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    return mixed;
  }, [selectedOS, allSymptoms, allCrossOSSymptoms, osConfig]);

  const results = useMemo(() => {
    return searchSymptoms(allSymptoms, query);
  }, [allSymptoms, query]);

  // Group results by category
  const grouped = useMemo(() => {
    const groups = {};
    results.forEach(s => {
      const cat = s.category || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(s);
    });
    return groups;
  }, [results]);

  const selectedOSName =
    selectedOS === 'all'
      ? 'All Platforms'
      : osConfig.operatingSystems.find(o => o.id === selectedOS)?.name || selectedOS;

  return (
    <div className="symptom-search container">
      <header className="symptom-header">
        <h1>🔍 What's the Problem?</h1>
        <p className="symptom-subtitle">
          Describe what's happening in your own words — no technical jargon needed.
          We'll match your symptom directly to the exact step-by-step fix across all operating systems.
        </p>

        {/* Operating System Filter */}
        <div
          className="os-switcher-row"
          role="group"
          aria-label="Filter symptoms by operating system"
          style={{ marginTop: '1.25rem', justifyContent: 'center' }}
        >
          <button
            type="button"
            aria-pressed={selectedOS === 'all'}
            className={`os-pill-btn ${selectedOS === 'all' ? 'active' : ''}`}
            onClick={() => handleSelectOS('all')}
          >
            <span aria-hidden="true">🌐</span>
            <span>All Platforms ({allCrossOSSymptoms.length})</span>
          </button>
          {osConfig.operatingSystems.map(os => {
            const count = allCrossOSSymptoms.filter(s => s.os === os.id).length;
            return (
              <button
                key={os.id}
                type="button"
                aria-pressed={selectedOS === os.id}
                className={`os-pill-btn ${selectedOS === os.id ? 'active' : ''}`}
                onClick={() => handleSelectOS(os.id)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                  <OSIcon os={os.id} size={16} />
                </span>
                <span>{os.name} ({count})</span>
              </button>
            );
          })}
        </div>

        <p className="symptom-active-filter-hint" aria-live="polite">
          Showing <strong>{results.length}</strong> symptom{results.length !== 1 ? 's' : ''} for <strong>{selectedOSName}</strong>
          {query ? ` matching "${query}"` : ''}
        </p>
      </header>

      <div className="symptom-search-area">
        <SearchBar
          placeholder={`Search ${selectedOSName} symptoms... e.g. 'wifi', 'battery', 'black screen', or 'slow'`}
          onChange={handleQueryChange}
          value={query}
        />
      </div>

      {/* Popular Symptoms Quick Pills */}
      {!query && popularSymptoms.length > 0 && (
        <section className="popular-symptoms" aria-labelledby="popular-heading">
          <h2 id="popular-heading">
            Popular {selectedOS === 'all' ? 'Problem' : selectedOSName} Symptoms
          </h2>
          <div className="symptom-pills">
            {popularSymptoms.map((s, idx) => (
              <button
                key={`${s.os || selectedOS}-${s.id}-${idx}`}
                type="button"
                className="symptom-pill pill-3d-hover"
                onClick={() => setQuery(s.text)}
              >
                {s.icon} {s.text} {s.os && <small style={{ opacity: 0.7 }}>({s.os})</small>}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Results */}
      <section className="symptom-results" aria-live="polite">
        {query && (
          <p className="results-count">
            Found {results.length} matching problem{results.length !== 1 ? 's' : ''}{' '}
            {selectedOS !== 'all' ? `in ${selectedOSName}` : 'across all platforms'}
          </p>
        )}

        {Object.entries(grouped).map(([category, symptoms]) => (
          <div key={`${selectedOS}-${category}`} className="symptom-category-group">
            <h3 className="symptom-category-title">{category}</h3>
            <div className="symptom-results-list">
              {symptoms.map((symptom, idx) => {
                const uniqueKey = `${symptom.os || 'os'}-${symptom.id}-${idx}`;
                const isExpanded = expandedSymptom === uniqueKey;

                return (
                  <div key={uniqueKey} className="symptom-result-item">
                    <button
                      type="button"
                      className={`symptom-result-header ${isExpanded ? 'expanded' : ''}`}
                      onClick={() => setExpandedSymptom(isExpanded ? null : uniqueKey)}
                      aria-expanded={isExpanded}
                      aria-controls={`symptom-${uniqueKey}-guides`}
                    >
                      <span className="symptom-result-icon">{symptom.icon}</span>
                      <span className="symptom-result-text">
                        {symptom.text}
                        {symptom.os && (
                          <span className="symptom-os-badge" style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <OSIcon os={symptom.os} size={13} />
                            {symptom.os.toUpperCase()}
                          </span>
                        )}
                      </span>
                      <span className="symptom-result-count">{symptom.guideIds.length} fix{symptom.guideIds.length !== 1 ? 'es' : ''}</span>
                      <span className="symptom-result-arrow">{isExpanded ? '▼' : '▶'}</span>
                    </button>
                    {isExpanded && (
                      <div id={`symptom-${uniqueKey}-guides`} className="symptom-guides-list">
                        {symptom.guideIds.map(gId => {
                          const guide = getGuideById(gId, symptom.os || 'windows');
                          return guide ? <GuideCard key={gId} guide={guide} /> : null;
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {query && results.length === 0 && (
          <div className="symptom-empty">
            <div className="symptom-empty-icon">🤔</div>
            <h2>No matching problems found in {selectedOSName}</h2>
            <p>Try simpler keywords, clear your search to see all {allSymptoms.length} {selectedOSName} symptoms, or switch to All Platforms.</p>
            <div className="symptom-empty-actions">
              <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>
                Clear Search
              </button>
              {selectedOS !== 'all' && (
                <button type="button" className="btn btn-secondary" onClick={() => handleSelectOS('all')}>
                  Search All Platforms
                </button>
              )}
              <Link to={`/guides/${selectedOS === 'all' ? 'windows' : selectedOS}`} className="btn btn-primary">
                Browse {selectedOS === 'all' ? 'Windows' : selectedOSName} Guides
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
