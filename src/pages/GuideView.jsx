import { useParams, Link } from 'react-router-dom';
import { getGuideById } from '../utils/contentLoader';
import LevelBadge from '../components/LevelBadge';
import StepList from '../components/StepList';
import WarningBox from '../components/WarningBox';
import OSIcon from '../components/OSIcon';

export default function GuideView() {
  const { osId = 'windows', guideId } = useParams();
  const guide = getGuideById(guideId, osId);

  if (!guide) {
    return (
      <div className="container guide-not-found">
        <div className="guide-not-found-content">
          <h1>😕 Guide Not Found</h1>
          <p>We couldn't find the guide you're looking for. It may have been moved or removed.</p>
          <Link to={`/guides/${osId}`} className="btn btn-primary">← Back to Guides</Link>
        </div>
      </div>
    );
  }

  const hasAdminSteps = guide.steps.some(s => s.adminRequired);
  const hasBackupSteps = guide.steps.some(s => s.backupAdvised);

  return (
    <article className="guide-view container" aria-labelledby="guide-title">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li><Link to={`/guides/${osId}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><OSIcon os={osId} size={14} /> Guides</Link></li>
          <li><Link to={`/guides/${osId}?category=${guide.category}`}>{guide.categoryName}</Link></li>
          <li aria-current="page">{guide.title}</li>
        </ol>
      </nav>

      {/* Header */}
      <header className="guide-header">
        <div className="guide-header-meta">
          <span className="guide-os-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '0.2rem 0.6rem', borderRadius: '1rem', background: 'var(--color-primary-bg)', color: 'var(--color-primary-dark)', fontSize: '0.8rem', fontWeight: 600 }}>
            <OSIcon os={osId} size={15} /> {osId.toUpperCase()}
          </span>
          <span className="guide-category-badge">{guide.categoryIcon} {guide.categoryName}</span>
          <LevelBadge level={guide.level} />
        </div>
        <h1 id="guide-title">{guide.title}</h1>
        <p className="guide-description">{guide.description}</p>
      </header>

      {/* Symptom Box */}
      <section className="guide-symptom-box" aria-labelledby="symptom-heading">
        <h2 id="symptom-heading">🩺 Symptom</h2>
        <p className="guide-symptom-text">{guide.symptom}</p>
      </section>

      {/* Important Warnings */}
      {hasAdminSteps && (
        <WarningBox type="info" title="Administrator Access Required">
          Some steps in this guide require administrator (admin) privileges. Right-click and select "Run as administrator" when prompted, or make sure you're logged in with an admin account.
        </WarningBox>
      )}
      {hasBackupSteps && (
        <WarningBox type="warning" title="Backup Your Data First">
          Some steps in this guide make changes that could affect your data. We strongly recommend creating a backup or System Restore point before proceeding. To create a restore point: search for "Create a restore point" in the Start menu.
        </WarningBox>
      )}

      {/* Possible Causes */}
      <section className="guide-causes" aria-labelledby="causes-heading">
        <h2 id="causes-heading">🔎 Possible Causes</h2>
        <ul className="causes-list">
          {guide.causes.map((cause, i) => (
            <li key={i}>{cause}</li>
          ))}
        </ul>
      </section>

      {/* Fix Steps */}
      <section className="guide-steps-section" aria-labelledby="steps-heading">
        <h2 id="steps-heading">🔧 Step-by-Step Fix</h2>
        <p className="steps-intro">Follow these steps in order, from safest to most advanced. Stop once your problem is fixed.</p>
        <StepList steps={guide.steps} os={osId} />
      </section>

      {/* Why This Works */}
      <section className="guide-explanation" aria-labelledby="why-heading">
        <h2 id="why-heading">💡 Why This Works</h2>
        <div className="explanation-box">
          <p>{guide.whyItWorks}</p>
        </div>
      </section>

      {/* Official References (when provided) */}
      {guide.references && guide.references.length > 0 && (
        <section className="guide-references" aria-labelledby="references-heading">
          <h2 id="references-heading">📚 Official References &amp; Tools</h2>
          <div className="references-box">
            <ul className="references-list">
              {guide.references.map((ref, i) => (
                <li key={i} className="reference-item">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="reference-link"
                  >
                    <span>{ref.title}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  {ref.note && <p className="reference-note">{ref.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Navigation */}
      <footer className="guide-footer">
        <Link to={`/guides/${osId}`} className="btn btn-outline">← Back to All Guides</Link>
        <Link to="/symptoms" className="btn btn-outline">🔍 Search Another Problem</Link>
      </footer>
    </article>
  );
}
