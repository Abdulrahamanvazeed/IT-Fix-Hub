import { useState, useEffect } from 'react';
import OSIcon from './OSIcon';

/**
 * WindowsScreenshot / Multi-OS Visualizer component
 * Renders an authentic, interactive visual mockup for:
 * - Windows 11 (Terminal, Task Manager, Device Manager, Settings)
 * - macOS Sonoma/Sequoia (Zsh Terminal, Activity Monitor, System Settings)
 * - Linux Ubuntu/GNOME (Bash Terminal, Htop Monitor, Systemd)
 * - Android (One UI / Pixel Phone frame, Network Reset, App Cache, ADB Console)
 * - iOS (iPhone frame with Dynamic Island, Cupertino Network Reset, Wi-Fi DNS, Battery Health)
 * - Dual Boot (GNU GRUB 2 Bootloader & RTC Clock Sync)
 */
export default function WindowsScreenshot({ 
  type = 'terminal', 
  title, 
  subtitle, 
  data = {}, 
  stepNum,
  os: explicitOS
}) {
  const [copied, setCopied] = useState(false);
  const [is3DActive, setIs3DActive] = useState(false);
  const [isOrbiting, setIsOrbiting] = useState(false);
  const [manualAngle, setManualAngle] = useState(0);
  const [mouseTilt, setMouseTilt] = useState({ x: 5, y: -4 });
  
  // Detect OS from prop, title, type or command
  const cmdString = data.command || '';
  const titleLower = (title || '').toLowerCase();
  
  const detectedOS = explicitOS || (
    data.os ? data.os :
    (titleLower.includes('ios') || type.includes('ios') ? 'ios' :
    (titleLower.includes('android') || type.includes('android') ? 'android' :
    (titleLower.includes('mac') || type.includes('mac') || cmdString.includes('tmutil') || cmdString.includes('dscacheutil') || cmdString.includes('mDNSResponder') ? 'macos' :
    (titleLower.includes('dualboot') || titleLower.includes('dual boot') || type.includes('grub') || titleLower.includes('grub') ? 'dualboot' :
    (titleLower.includes('linux') || type.includes('linux') || cmdString.includes('systemctl') || cmdString.includes('apt') || cmdString.includes('timedatectl') ? 'linux' :
    'windows')))))
  );

  // Active sub-tab state inside the simulator
  const [activeSubTab, setActiveSubTab] = useState(data.defaultTab || 'main');
  const [resetFeedback, setResetFeedback] = useState(null);
  const [selectedGrubOption, setSelectedGrubOption] = useState(0);

  // Reset tab if data changes
  useEffect(() => {
    setActiveSubTab(data.defaultTab || 'main');
    setResetFeedback(null);
  }, [type, title, detectedOS]);

  const handleMouseMove = (e) => {
    if (!is3DActive || isOrbiting) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = (x / rect.width) - 0.5;
    const yPercent = (y / rect.height) - 0.5;
    setMouseTilt({
      x: -(yPercent * 20),
      y: xPercent * 26
    });
  };

  const handleMouseLeave = () => {
    if (!isOrbiting) {
      setMouseTilt({ x: 5, y: -4 });
    }
  };

  const get3DStyle = () => {
    if (isOrbiting) return {}; // Handled by CSS keyframe orbit360
    if (is3DActive) {
      const rotY = manualAngle !== 0 ? manualAngle : mouseTilt.y;
      return {
        transform: `perspective(1400px) rotateX(${mouseTilt.x.toFixed(1)}deg) rotateY(${rotY}deg) translateZ(24px)`,
        transition: manualAngle !== 0 ? 'none' : 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)'
      };
    }
    return {};
  };

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateAction = (msg) => {
    setResetFeedback(msg);
    setTimeout(() => setResetFeedback(null), 3500);
  };

  return (
    <div className="win-screenshot-wrapper">
      {/* Top Meta Bar with 360 & 3D Controls */}
      <div className="win-screenshot-bar">
        <span className="win-screenshot-tag">
          <span className="win-screenshot-pulse"></span>
          <OSIcon os={detectedOS} size={15} />
          <span>
            Visual Walkthrough {stepNum ? `• Step ${stepNum}` : ''} • {
              detectedOS === 'windows' ? 'Windows 11' :
              detectedOS === 'macos' ? 'macOS Sonoma' :
              detectedOS === 'linux' ? 'Ubuntu Linux' :
              detectedOS === 'android' ? 'Android 14 (One UI)' :
              detectedOS === 'ios' ? 'iOS 18 (iPhone)' : 'GNU GRUB Dual Boot'
            }
          </span>
        </span>

        {/* 360° & 3D Interactive Control Panel */}
        <div className="win-3d-controls-panel">
          <button 
            type="button" 
            className={`win-3d-action-btn ${is3DActive && !isOrbiting && manualAngle === 0 ? 'active' : ''}`}
            onClick={() => {
              setIs3DActive(!is3DActive);
              setIsOrbiting(false);
              setManualAngle(0);
            }}
            title="Interactive Mouse-Tracking 3D Gyro"
          >
            {is3DActive && !isOrbiting && manualAngle === 0 ? '🧊 3D Gyro: ON' : '🧊 3D Tilt'}
          </button>

          <button 
            type="button" 
            className={`win-3d-action-btn win-3d-orbit-btn ${isOrbiting ? 'active' : ''}`}
            onClick={() => {
              const next = !isOrbiting;
              setIsOrbiting(next);
              setIs3DActive(next);
              setManualAngle(0);
            }}
            title="Continuous 360-degree Turntable Spin"
          >
            🔄 360° Orbit {isOrbiting ? '●' : ''}
          </button>

          <div className="win-3d-spin-control" title="Drag slider to manually rotate 360 degrees">
            <span className="win-3d-spin-deg">{manualAngle}°</span>
            <input 
              type="range" 
              min="0" 
              max="360" 
              value={manualAngle}
              onChange={(e) => {
                setManualAngle(Number(e.target.value));
                setIsOrbiting(false);
                setIs3DActive(true);
              }}
              className="win-3d-angle-slider"
              aria-label="360 degree spin angle"
            />
          </div>

          {(is3DActive || isOrbiting || manualAngle !== 0) && (
            <button 
              type="button" 
              className="win-3d-action-btn win-3d-flat-btn"
              onClick={() => {
                setIs3DActive(false);
                setIsOrbiting(false);
                setManualAngle(0);
                setMouseTilt({ x: 5, y: -4 });
              }}
              title="Reset View to Flat 2D"
            >
              🎯 2D Flat
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          1. ANDROID AUTHENTIC PHONE SCREEN
         ========================================================================= */}
      {detectedOS === 'android' && (
        <div 
          className={`os-phone-frame android-frame ${is3DActive ? 'win-3d-tilt' : ''} ${isOrbiting ? 'win-3d-orbiting' : ''}`}
          style={get3DStyle()}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="win-3d-holographic-glare" aria-hidden="true" style={{ opacity: is3DActive || isOrbiting ? 0.35 : 0 }}></div>
          {/* Status Bar */}
          <div className="android-status-bar">
            <span className="android-time">10:30</span>
            <div className="android-status-icons">
              <span>📶 5G</span>
              <span>📡 Wi-Fi</span>
              <span>🔋 94%</span>
            </div>
          </div>

          {/* Android Navigation / App Header */}
          <div className="android-app-header">
            <span className="android-back-arrow">←</span>
            <span className="android-header-title">System &amp; Network Diagnostics</span>
            <span className="android-header-menu">⋮</span>
          </div>

          {/* Android Interactive Sub Tabs */}
          <div className="os-subtabs-nav">
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'reset' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('reset')}
            >
              📶 Reset Network
            </button>
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'cache' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('cache')}
            >
              🧹 Clear App Cache
            </button>
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'adb' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('adb')}
            >
              ⚡ ADB Terminal
            </button>
          </div>

          {/* Android Body Content */}
          <div className="android-screen-body">
            {resetFeedback && (
              <div className="os-feedback-toast animate-fade-in">
                {resetFeedback}
              </div>
            )}

            {(activeSubTab === 'main' || activeSubTab === 'reset') && (
              <div className="android-card-group">
                <div className="android-info-banner">
                  <span className="android-info-icon">ℹ️</span>
                  <div>
                    <strong>Reset Wi-Fi, mobile &amp; Bluetooth</strong>
                    <p>This will reset all network settings back to default. Saved Wi-Fi networks will be disconnected.</p>
                  </div>
                </div>

                <div className="android-list-card">
                  <div className="android-list-item">
                    <span>📡 Wi-Fi Networks &amp; Saved Passwords</span>
                    <span className="android-item-badge">Will Clear</span>
                  </div>
                  <div className="android-list-item">
                    <span>📶 Mobile Data Configuration (APN)</span>
                    <span className="android-item-badge">Will Re-register</span>
                  </div>
                  <div className="android-list-item">
                    <span>🎧 Paired Bluetooth Devices</span>
                    <span className="android-item-badge">Will Unpair</span>
                  </div>
                </div>

                <div className="android-action-box">
                  <button 
                    type="button" 
                    className="android-btn-primary"
                    onClick={() => handleSimulateAction('✅ Network settings reset successfully! Wi-Fi stack reinitialized.')}
                  >
                    👉 Tap: Reset Settings
                  </button>
                  <small>No personal files, photos, or apps will be deleted.</small>
                </div>
              </div>
            )}

            {activeSubTab === 'cache' && (
              <div className="android-card-group">
                <div className="android-app-badge-row">
                  <div className="android-app-avatar">⚙️</div>
                  <div>
                    <strong>Google Play Services &amp; System UI</strong>
                    <small>com.google.android.gms • Version 24.12.14</small>
                  </div>
                </div>

                <div className="android-storage-breakdown">
                  <div className="storage-row">
                    <span>App Size</span>
                    <span>142 MB</span>
                  </div>
                  <div className="storage-row">
                    <span>User Data</span>
                    <span>284 MB</span>
                  </div>
                  <div className="storage-row highlight">
                    <span>Cache (Corrupted Temp Data)</span>
                    <strong style={{ color: '#ef4444' }}>680 MB</strong>
                  </div>
                </div>

                <div className="android-buttons-row">
                  <button 
                    type="button" 
                    className="android-btn-secondary"
                    onClick={() => handleSimulateAction('🛑 App Force Stopped successfully.')}
                  >
                    Force Stop
                  </button>
                  <button 
                    type="button" 
                    className="android-btn-primary"
                    onClick={() => handleSimulateAction('🧹 680 MB Cache Cleared! Apps and battery drain restored.')}
                  >
                    👉 Clear Cache
                  </button>
                </div>
              </div>
            )}

            {activeSubTab === 'adb' && (
              <div className="android-adb-terminal">
                <div className="android-terminal-header">
                  <span>ADB Shell Connection: localhost:5555</span>
                  <span className="adb-online-dot">● Device Online</span>
                </div>
                <div className="terminal-code-block">
                  <span className="terminal-prompt">$ adb shell</span>
                  <span className="terminal-cmd">pm clear com.google.android.gms &amp;&amp; am broadcast -a android.intent.action.BOOT_COMPLETED</span>
                  <pre className="terminal-output">
                    Success! Cache partition wiped.{"\n"}
                    Broadcast completed: result=0
                  </pre>
                </div>
                <button 
                  type="button" 
                  className="win-copy-btn"
                  onClick={() => handleCopy('adb shell pm clear com.google.android.gms')}
                >
                  {copied ? '✅ Copied to Clipboard!' : '📋 Copy ADB Command'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          2. iOS AUTHENTIC iPHONE SCREEN
         ========================================================================= */}
      {detectedOS === 'ios' && (
        <div 
          className={`os-phone-frame ios-frame ${is3DActive ? 'win-3d-tilt' : ''} ${isOrbiting ? 'win-3d-orbiting' : ''}`}
          style={get3DStyle()}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="win-3d-holographic-glare" aria-hidden="true" style={{ opacity: is3DActive || isOrbiting ? 0.35 : 0 }}></div>
          {/* Dynamic Island Notch */}
          <div className="ios-dynamic-island">
            <span className="ios-island-cam"></span>
            <span className="ios-island-sensor"></span>
          </div>

          {/* iOS Status Bar */}
          <div className="ios-status-bar">
            <span className="ios-time">9:41</span>
            <div className="ios-status-icons">
              <span>📶 5G</span>
              <span>📡</span>
              <span>100% 🔋</span>
            </div>
          </div>

          {/* iOS Cupertino Header */}
          <div className="ios-nav-header">
            <span className="ios-back-link">‹ Settings</span>
            <span className="ios-nav-title">General</span>
            <span style={{ width: '40px' }}></span>
          </div>

          {/* iOS Interactive Sub Tabs */}
          <div className="os-subtabs-nav ios-tabs">
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'reset' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('reset')}
            >
              ⚠️ Reset Network
            </button>
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'dns' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('dns')}
            >
              📡 Wi-Fi &amp; DNS
            </button>
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'battery' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('battery')}
            >
              🔋 Battery Health
            </button>
          </div>

          {/* iOS Body Content */}
          <div className="ios-screen-body">
            {resetFeedback && (
              <div className="os-feedback-toast animate-fade-in">
                {resetFeedback}
              </div>
            )}

            {(activeSubTab === 'main' || activeSubTab === 'reset') && (
              <div className="ios-grouped-table">
                <div className="ios-alert-card">
                  <div className="ios-alert-icon">⚠️</div>
                  <h4 className="ios-alert-title">Reset Network Settings</h4>
                  <p className="ios-alert-desc">
                    This will reset all network settings, returning them to factory defaults. Wi-Fi networks and passwords, cellular settings, and VPN &amp; APN settings will be removed.
                  </p>
                  <div className="ios-alert-actions">
                    <button 
                      type="button" 
                      className="ios-btn-destructive"
                      onClick={() => handleSimulateAction('✅ iOS Network Stack Restored to Factory Defaults! Rebooting network controller...')}
                    >
                      Reset Network Settings
                    </button>
                    <button 
                      type="button" 
                      className="ios-btn-cancel"
                      onClick={() => handleSimulateAction('Action cancelled.')}
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div className="ios-section-footer">
                  Does not erase your iPhone data, photos, contacts, or iCloud accounts.
                </div>
              </div>
            )}

            {activeSubTab === 'dns' && (
              <div className="ios-grouped-table">
                <div className="ios-group-header">WI-FI DIAGNOSTICS &amp; DNS</div>
                <div className="ios-cell-row">
                  <span>Network Name</span>
                  <span className="ios-cell-val">Office-5G-Ultra ✓</span>
                </div>
                <div className="ios-cell-row">
                  <span>Private Wi-Fi Address</span>
                  <span className="ios-toggle active"></span>
                </div>
                <div className="ios-cell-row">
                  <span>Configure DNS</span>
                  <span className="ios-cell-val">Manual (1.1.1.1) ›</span>
                </div>
                <div className="ios-cell-row">
                  <span>IP Address (DHCP)</span>
                  <span className="ios-cell-val">192.168.1.145</span>
                </div>
                <div className="ios-action-cell">
                  <button 
                    type="button" 
                    className="ios-link-btn"
                    onClick={() => handleSimulateAction('🔄 DHCP Lease renewed! New IP obtained: 192.168.1.145')}
                  >
                    👉 Renew DHCP Lease
                  </button>
                </div>
              </div>
            )}

            {activeSubTab === 'battery' && (
              <div className="ios-grouped-table">
                <div className="ios-group-header">BATTERY HEALTH &amp; CHARGING</div>
                <div className="ios-cell-row">
                  <span>Maximum Capacity</span>
                  <strong style={{ color: '#22c55e' }}>96%</strong>
                </div>
                <div className="ios-cell-row">
                  <span>Peak Performance Capability</span>
                  <span className="ios-cell-val">Normal</span>
                </div>
                <div className="ios-cell-row">
                  <span>Clean Energy Charging</span>
                  <span className="ios-toggle active"></span>
                </div>
                <div className="ios-section-footer">
                  Your battery is currently supporting normal peak performance.
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          3. DUAL BOOT (GNU GRUB 2 BOOTLOADER)
         ========================================================================= */}
      {detectedOS === 'dualboot' && (
        <div 
          className={`os-grub-frame ${is3DActive ? 'win-3d-tilt' : ''} ${isOrbiting ? 'win-3d-orbiting' : ''}`}
          style={get3DStyle()}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="win-3d-holographic-glare" aria-hidden="true" style={{ opacity: is3DActive || isOrbiting ? 0.35 : 0 }}></div>
          <div className="grub-topbar">
            <span>GNU GRUB  version 2.06 — Cross-Platform OS Boot Selector</span>
            <span className="grub-status-pill">Interactive BIOS/UEFI</span>
          </div>

          <div className="os-subtabs-nav">
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'grub' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('grub')}
            >
              💻 GRUB 2 Boot Menu
            </button>
            <button 
              type="button" 
              className={`os-subtab-btn ${activeSubTab === 'rtc' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('rtc')}
            >
              ⚡ Dual Boot Clock Fix (RTC)
            </button>
          </div>

          {activeSubTab === 'rtc' ? (
            <div className="grub-terminal-content">
              <div className="win-terminal-meta">
                <span>Dual Boot Real-Time Clock (RTC) Synchronizer</span>
                <span>Resolves time shift when switching between Windows &amp; Linux</span>
              </div>
              <div className="win-terminal-cmd-block">
                <span className="win-prompt">root@dualboot:~# </span>
                <span className="win-command-text">timedatectl set-local-rtc 1 --adjust-system-clock</span>
              </div>
              <div className="win-terminal-output">
                <pre>
                  RTC in local TZ: yes{"\n"}
                  Warning: The RTC configured to local time is synchronized with Windows.{"\n"}
                  Windows and Linux clocks are now 100% synchronized!
                </pre>
              </div>
              <button 
                type="button" 
                className="win-copy-btn"
                onClick={() => handleCopy('timedatectl set-local-rtc 1 --adjust-system-clock')}
              >
                {copied ? '✅ Copied to Clipboard!' : '📋 Copy RTC Fix Command'}
              </button>
            </div>
          ) : (
            <div className="grub-menu-box">
              <div className="grub-border-box">
                {[
                  { id: 0, title: '* Ubuntu 24.04 LTS (Linux 6.8.0-generic)', desc: 'Primary Linux Operating System' },
                  { id: 1, title: '  Advanced options for Ubuntu (Recovery / Safe Mode)', desc: 'Kernel recovery & rescue shell' },
                  { id: 2, title: '  Windows Boot Manager (on /dev/nvme0n1p1)', desc: 'Boots into Windows 11 Enterprise' },
                  { id: 3, title: '  UEFI Firmware Settings', desc: 'Enter Motherboard BIOS / UEFI setup' },
                ].map((item) => (
                  <div 
                    key={item.id}
                    className={`grub-menu-item ${selectedGrubOption === item.id ? 'active' : ''}`}
                    onClick={() => setSelectedGrubOption(item.id)}
                  >
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
              <div className="grub-footer-instructions">
                <p>Use the ↑ and ↓ keys (or tap an option) to select which entry is highlighted.</p>
                <p>Press <strong>Enter</strong> to boot the selected OS, <strong>'e'</strong> to edit commands before booting.</p>
                <p className="grub-timer">The highlighted entry will be executed automatically in <strong>4s</strong>.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          4. DESKTOP WINDOWS (WINDOWS 11, macOS, LINUX)
         ========================================================================= */}
      {(detectedOS === 'windows' || detectedOS === 'macos' || detectedOS === 'linux') && (
        <div 
          className={`win-window-frame ${is3DActive ? 'win-3d-tilt' : ''} ${isOrbiting ? 'win-3d-orbiting' : ''} ${detectedOS === 'macos' ? 'win-theme-mac' : (detectedOS === 'linux' ? 'win-theme-linux' : `win-theme-${type}`)}`}
          style={get3DStyle()}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="win-3d-holographic-glare" aria-hidden="true" style={{ opacity: is3DActive || isOrbiting ? 0.35 : 0 }}></div>
          {/* Title Bar */}
          <div className="win-titlebar">
            <div className="win-titlebar-left">
              {detectedOS === 'macos' ? (
                <div className="mac-window-controls" aria-hidden="true" style={{ display: 'flex', gap: '7px', marginRight: '8px' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ff5f56', display: 'inline-block' }}></span>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ffbd2e', display: 'inline-block' }}></span>
                  <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#27c93f', display: 'inline-block' }}></span>
                </div>
              ) : detectedOS === 'linux' ? (
                <span className="linux-title-icon" style={{ marginRight: '6px' }}>🐧</span>
              ) : (
                <span className="win-app-icon">
                  {type === 'terminal' && '⬛'}
                  {type === 'device-manager' && '🔌'}
                  {type === 'task-manager' && '📊'}
                  {type === 'registry' && '🗝️'}
                  {type === 'settings' && '⚙️'}
                  {type === 'services' && '⚙️'}
                  {type === 'bsod' && ':( '}
                  {type === 'disk-utility' && '💽'}
                </span>
              )}
              <span className="win-titlebar-text">
                {title || (
                  detectedOS === 'macos' ? 'Terminal — zsh — 80×24' :
                  detectedOS === 'linux' ? 'bash — rahaman@ubuntu-desktop:~' :
                  type === 'terminal' ? 'Administrator: Windows Terminal / Command Prompt' :
                  type === 'device-manager' ? 'Device Manager' :
                  type === 'task-manager' ? 'Task Manager' :
                  type === 'registry' ? 'Registry Editor' :
                  type === 'settings' ? 'Settings' :
                  type === 'services' ? 'Services (Local)' :
                  type === 'bsod' ? 'Windows Stop Code Recovery' : 'Disk Utility'
                )}
              </span>
            </div>
            {detectedOS !== 'macos' && (
              <div className="win-window-controls" aria-hidden="true">
                <span className="win-btn-minimize">─</span>
                <span className="win-btn-maximize">□</span>
                <span className="win-btn-close">✕</span>
              </div>
            )}
          </div>

          {/* Interactive Sub-Tabs for Desktop OSes */}
          <div className="os-subtabs-nav desktop-subtabs">
            {detectedOS === 'windows' && (
              <>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'terminal' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('terminal')}
                >
                  ⬛ Terminal / CMD
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'taskmgr' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('taskmgr')}
                >
                  📊 Task Manager
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'devmgr' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('devmgr')}
                >
                  🔌 Device Manager
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'settings' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('settings')}
                >
                  ⚙️ Settings
                </button>
              </>
            )}

            {detectedOS === 'macos' && (
              <>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'terminal' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('terminal')}
                >
                  ⬛ Zsh Terminal
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'activity' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('activity')}
                >
                  📊 Activity Monitor
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'macnet' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('macnet')}
                >
                  🍎 Network Settings
                </button>
              </>
            )}

            {detectedOS === 'linux' && (
              <>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'main' || activeSubTab === 'terminal' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('terminal')}
                >
                  ⬛ Bash Terminal
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'htop' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('htop')}
                >
                  ⚡ Htop Monitor
                </button>
                <button 
                  type="button" 
                  className={`os-subtab-btn ${activeSubTab === 'systemd' ? 'active' : ''}`}
                  onClick={() => setActiveSubTab('systemd')}
                >
                  🐧 Systemd Services
                </button>
              </>
            )}
          </div>

          {/* Window Content by Active Tab and Type */}
          <div className="win-window-body">
            {resetFeedback && (
              <div className="os-feedback-toast animate-fade-in">
                {resetFeedback}
              </div>
            )}

            {/* --- macOS Activity Monitor --- */}
            {detectedOS === 'macos' && activeSubTab === 'activity' && (
              <div className="win-taskmgr-content">
                <div className="mac-activity-toolbar">
                  <span className="win-tab active">CPU</span>
                  <span className="win-tab">Memory</span>
                  <span className="win-tab">Energy</span>
                  <span className="win-tab">Disk</span>
                  <span className="win-tab">Network</span>
                </div>
                <div className="win-taskmgr-table">
                  <div className="win-table-header">
                    <span>Process Name</span>
                    <span className="win-col-right">% CPU</span>
                    <span className="win-col-right">Memory</span>
                    <span className="win-col-right">Kind</span>
                  </div>
                  <div className="win-table-row win-row-danger">
                    <span className="win-proc-name">🔥 mDNSResponder (Runaway DNS Cache)</span>
                    <span className="win-col-right win-meter-high">88.2%</span>
                    <span className="win-col-right">240 MB</span>
                    <span className="win-col-right">Apple Silicon</span>
                  </div>
                  <div className="win-table-row">
                    <span className="win-proc-name">🌐 Safari Networking</span>
                    <span className="win-col-right">3.8%</span>
                    <span className="win-col-right">412 MB</span>
                    <span className="win-col-right">Apple Silicon</span>
                  </div>
                  <div className="win-table-row">
                    <span className="win-proc-name">🖥️ WindowServer</span>
                    <span className="win-col-right">1.4%</span>
                    <span className="win-col-right">380 MB</span>
                    <span className="win-col-right">Apple Silicon</span>
                  </div>
                </div>
                <div className="win-taskmgr-footer">
                  <button 
                    type="button" 
                    className="win-endtask-btn"
                    onClick={() => handleSimulateAction('🛑 killall -HUP mDNSResponder executed. Process memory freed!')}
                  >
                    Force Quit Process (⌥ + ⌘ + Esc)
                  </button>
                </div>
              </div>
            )}

            {/* --- macOS Network Settings --- */}
            {detectedOS === 'macos' && activeSubTab === 'macnet' && (
              <div className="win-settings-content">
                <div className="mac-settings-card">
                  <h4>🍎 System Settings &gt; Network</h4>
                  <div className="mac-net-row">
                    <span>Wi-Fi (Connected)</span>
                    <span className="mac-status-green">● 192.168.1.104</span>
                  </div>
                  <div className="mac-net-row">
                    <span>DNS Servers</span>
                    <span>1.1.1.1, 8.8.8.8</span>
                  </div>
                  <div className="mac-net-row">
                    <span>DNS Cache Status</span>
                    <span className="mac-status-warn">Flush Recommended</span>
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    <button 
                      type="button" 
                      className="win-copy-btn"
                      onClick={() => handleCopy('sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder')}
                    >
                      {copied ? '✅ Copied!' : '📋 Copy DNS Flush Command'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* --- Linux Htop Monitor --- */}
            {detectedOS === 'linux' && activeSubTab === 'htop' && (
              <div className="linux-htop-content">
                <div className="htop-header-bars">
                  <div className="htop-bar-line">1  [|||||||||||||||||||||||||| 64.2%]</div>
                  <div className="htop-bar-line">2  [|||||||||| 24.1%]</div>
                  <div className="htop-bar-line">Mem[|||||||||||||||| 3.42G/15.6G]</div>
                  <div className="htop-bar-line">Swp[| 120M/4.00G]</div>
                </div>
                <div className="win-taskmgr-table">
                  <div className="win-table-header">
                    <span>PID</span>
                    <span>USER</span>
                    <span className="win-col-right">CPU%</span>
                    <span className="win-col-right">MEM%</span>
                    <span>Command</span>
                  </div>
                  <div className="win-table-row win-row-danger">
                    <span>1408</span>
                    <span>root</span>
                    <span className="win-col-right win-meter-high">78.4</span>
                    <span className="win-col-right">4.2</span>
                    <span className="win-proc-name">/usr/sbin/NetworkManager --no-daemon</span>
                  </div>
                  <div className="win-table-row">
                    <span>2210</span>
                    <span>rahaman</span>
                    <span className="win-col-right">2.1</span>
                    <span className="win-col-right">6.8</span>
                    <span className="win-proc-name">/usr/bin/gnome-shell</span>
                  </div>
                </div>
                <div className="win-taskmgr-footer">
                  <button 
                    type="button" 
                    className="win-endtask-btn"
                    onClick={() => handleSimulateAction('🔄 sudo systemctl restart NetworkManager executed.')}
                  >
                    Restart Service (F9 Kill)
                  </button>
                </div>
              </div>
            )}

            {/* --- Linux Systemd Console --- */}
            {detectedOS === 'linux' && activeSubTab === 'systemd' && (
              <div className="win-services-content">
                <div className="win-services-table">
                  <div className="win-svc-row win-svc-header">
                    <span>Unit</span>
                    <span>Load</span>
                    <span>Active</span>
                    <span>Sub</span>
                    <span>Description</span>
                  </div>
                  <div className="win-svc-row win-svc-highlight">
                    <span><strong>NetworkManager.service</strong></span>
                    <span>loaded</span>
                    <span className="win-status-running">● active</span>
                    <span>running</span>
                    <span>Network Connection Manager</span>
                  </div>
                  <div className="win-svc-row">
                    <span>systemd-resolved.service</span>
                    <span>loaded</span>
                    <span className="win-status-running">● active</span>
                    <span>running</span>
                    <span>Network Name Resolution</span>
                  </div>
                </div>
                <div className="win-svc-controls">
                  <span>Action:</span>
                  <button 
                    type="button" 
                    className="win-mock-btn win-mock-btn-accent"
                    onClick={() => handleSimulateAction('🔄 Service restarted successfully via systemd!')}
                  >
                    🔄 sudo systemctl restart NetworkManager
                  </button>
                </div>
              </div>
            )}

            {/* --- Windows Task Manager --- */}
            {(type === 'task-manager' || activeSubTab === 'taskmgr') && (
              <div className="win-taskmgr-content">
                <div className="win-taskmgr-tabs">
                  <span 
                    className={`win-tab ${activeSubTab === 'perf' ? 'active' : (activeSubTab === 'startup' ? '' : 'active')}`} 
                    onClick={() => setActiveSubTab('taskmgr')}
                  >
                    Processes
                  </span>
                  <span 
                    className={`win-tab ${activeSubTab === 'perf' ? 'active' : ''}`} 
                    onClick={() => setActiveSubTab('perf')}
                  >
                    Performance
                  </span>
                  <span 
                    className={`win-tab ${activeSubTab === 'startup' ? 'active' : ''}`} 
                    onClick={() => setActiveSubTab('startup')}
                  >
                    Startup Apps
                  </span>
                </div>

                {activeSubTab === 'perf' ? (
                  <div className="win-perf-view">
                    <div className="perf-metric-header">
                      <h3>CPU Utilization: <strong>84.2%</strong> (3.8 GHz)</h3>
                      <p>6 Cores, 12 Logical Processors • System up time: 3:14:22</p>
                    </div>
                    <div className="perf-chart-mock">
                      <div className="perf-bar" style={{ height: '80%' }}></div>
                      <div className="perf-bar" style={{ height: '75%' }}></div>
                      <div className="perf-bar" style={{ height: '88%' }}></div>
                      <div className="perf-bar" style={{ height: '84%' }}></div>
                    </div>
                    <div className="perf-stats-grid">
                      <div><strong>Memory:</strong> 12.4 / 16.0 GB (78%)</div>
                      <div><strong>Disk (C:):</strong> 1% (Active Time)</div>
                    </div>
                  </div>
                ) : activeSubTab === 'startup' ? (
                  <div className="win-taskmgr-table">
                    <div className="win-table-header">
                      <span>Name</span>
                      <span>Publisher</span>
                      <span>Status</span>
                      <span className="win-col-right">Startup Impact</span>
                    </div>
                    <div className="win-table-row win-row-danger">
                      <span className="win-proc-name">🛑 Steam / Background Client</span>
                      <span>Valve Corp</span>
                      <span className="win-badge-danger">Enabled</span>
                      <span className="win-col-right win-meter-high">High</span>
                    </div>
                    <div className="win-table-row">
                      <span className="win-proc-name">☁️ Microsoft OneDrive</span>
                      <span>Microsoft Corporation</span>
                      <span>Enabled</span>
                      <span className="win-col-right">Medium</span>
                    </div>
                    <div className="win-table-row">
                      <span className="win-proc-name">🎧 Spotify Web Helper</span>
                      <span>Spotify AB</span>
                      <span style={{ color: '#22c55e' }}>Disabled</span>
                      <span className="win-col-right">None</span>
                    </div>
                  </div>
                ) : (
                  <div className="win-taskmgr-table">
                    <div className="win-table-header">
                      <span>Name</span>
                      <span className="win-col-right">CPU</span>
                      <span className="win-col-right">Memory</span>
                      <span className="win-col-right">Status</span>
                    </div>
                    <div className="win-table-row win-row-danger">
                      <span className="win-proc-name">🔥 {data.culprit || 'High CPU / System Resource Hog'}</span>
                      <span className="win-col-right win-meter-high">{data.cpu || '89.4%'}</span>
                      <span className="win-col-right win-meter-medium">{data.mem || '3,840 MB'}</span>
                      <span className="win-col-right"><span className="win-badge-danger">Very High</span></span>
                    </div>
                    <div className="win-table-row">
                      <span className="win-proc-name">🌐 Google Chrome (18 tabs)</span>
                      <span className="win-col-right">4.1%</span>
                      <span className="win-col-right">820 MB</span>
                      <span className="win-col-right">Normal</span>
                    </div>
                    <div className="win-table-row">
                      <span className="win-proc-name">🪟 Windows Explorer</span>
                      <span className="win-col-right">0.8%</span>
                      <span className="win-col-right">94 MB</span>
                      <span className="win-col-right">Normal</span>
                    </div>
                  </div>
                )}

                <div className="win-taskmgr-footer">
                  <span className="win-footer-note">Select runaway process and click End Task to immediately restore PC performance</span>
                  <button 
                    type="button" 
                    className="win-endtask-btn"
                    onClick={() => handleSimulateAction('🛑 Runaway Process terminated! CPU dropped to 4.2%.')}
                  >
                    End Task (Ctrl + Del)
                  </button>
                </div>
              </div>
            )}

            {/* --- Windows Device Manager --- */}
            {(type === 'device-manager' || activeSubTab === 'devmgr') && (
              <div className="win-devmgr-content">
                <div className="win-devmgr-toolbar">
                  <span>File</span><span>Action</span><span>View</span><span>Help</span>
                </div>
                <div className="win-devmgr-tree">
                  <div className="win-tree-root">💻 DESKTOP-RAHAMAN-PC</div>
                  <div className="win-tree-item">📁 Audio inputs and outputs</div>
                  <div className="win-tree-item">📁 Batteries</div>
                  <div className="win-tree-item win-tree-expanded">
                    <span className="win-tree-arrow">▼</span> 📁 Network adapters
                    <div className="win-tree-sublist">
                      <div className="win-tree-subitem">Realtek Gaming 2.5GbE Family Controller</div>
                      <div className="win-tree-subitem win-tree-highlighted">
                        <span className="win-warning-icon">⚠️</span> 
                        <strong>{data.deviceName || 'Intel(R) Wi-Fi 6 AX201 160MHz'}</strong>
                        <span className="win-callout-pill">👉 Target Device</span>
                      </div>
                      <div className="win-tree-subitem">WAN Miniport (IP)</div>
                    </div>
                  </div>
                  <div className="win-tree-item">📁 Display adapters</div>
                  <div className="win-tree-item">📁 Processors</div>
                </div>
                <div className="win-callout-dialog">
                  <div className="win-dialog-header">
                    <strong>Properties • Driver Management</strong>
                  </div>
                  <div className="win-dialog-actions">
                    <button 
                      type="button" 
                      className="win-mock-btn win-mock-btn-primary"
                      onClick={() => handleSimulateAction('🔍 Searching Windows Update for official certified driver...')}
                    >
                      Update Driver...
                    </button>
                    <button 
                      type="button" 
                      className="win-mock-btn win-mock-btn-accent"
                      onClick={() => handleSimulateAction('✅ Driver rolled back to stable previous build!')}
                    >
                      👉 Roll Back Driver
                    </button>
                    <button 
                      type="button" 
                      className="win-mock-btn win-mock-btn-danger"
                      onClick={() => handleSimulateAction('⚠️ Device uninstalled. Windows will reinstall clean driver on reboot.')}
                    >
                      Uninstall Device
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* --- Windows Settings App --- */}
            {(type === 'settings' || activeSubTab === 'settings') && (
              <div className="win-settings-content">
                <div className="win-settings-split">
                  <div className="win-settings-sidebar">
                    <div className="win-settings-user">
                      <span className="win-avatar">AR</span>
                      <div>
                        <strong>Abdul Rahaman</strong>
                        <small>Local Administrator</small>
                      </div>
                    </div>
                    <div className="win-nav-item active">💻 System &amp; Network</div>
                    <div className="win-nav-item">🌐 Internet Reset</div>
                    <div className="win-nav-item">📦 Apps &amp; Default Programs</div>
                    <div className="win-nav-item">🔄 Windows Update</div>
                  </div>
                  <div className="win-settings-main">
                    <div className="win-settings-breadcrumb">
                      {data.breadcrumb || 'Settings > Network & Internet > Advanced Network Settings'}
                    </div>
                    <div className="win-settings-card">
                      <div className="win-settings-card-header">
                        <strong>Network Reset (Reinstall Network Adapters)</strong>
                        <p>This will remove then reinstall all your network adapters, and set other networking components back to their original settings.</p>
                      </div>
                      <div className="win-toggle-row">
                        <span>Automatic DNS &amp; DHCP Configuration</span>
                        <span className="win-mock-toggle active"></span>
                      </div>
                      <div className="win-setting-action-row">
                        <button 
                          type="button" 
                          className="win-mock-btn win-mock-btn-primary"
                          onClick={() => handleSimulateAction('✅ Windows Network Stack Reset Initiated! Restarting network services...')}
                        >
                          👉 Reset Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- Default Terminal / Command Prompt --- */}
            {(activeSubTab === 'main' || activeSubTab === 'terminal') && (
              <div className="win-terminal-content">
                <div className="win-terminal-meta">
                  <span>{detectedOS === 'macos' ? 'Last login: Today on ttys000 — macOS Sonoma/Sequoia' : (detectedOS === 'linux' ? 'Linux 6.8.0-generic x86_64 — GNU Bash' : 'Microsoft Windows [Version 10.0.22631.3007]')}</span>
                  <span>{detectedOS === 'macos' ? 'Apple Inc. All rights reserved. Administrator mode.' : (detectedOS === 'linux' ? 'System load: 0.12, 0.08, 0.05 — All rights reserved.' : '(c) Microsoft Corporation. Run as Administrator.')}</span>
                </div>
                <div className="win-terminal-cmd-block">
                  <span className="win-prompt">
                    {detectedOS === 'macos' ? 'rahaman@MacBook-Pro ~ % ' : (detectedOS === 'linux' ? 'rahaman@ubuntu-desktop:~$ ' : 'C:\\Windows\\System32> ')}
                  </span>
                  <span className="win-command-text">{data.command || (detectedOS === 'macos' ? 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder' : (detectedOS === 'linux' ? 'sudo update-grub && sudo systemctl restart NetworkManager' : 'ipconfig /flushdns && netsh winsock reset'))}</span>
                  <span className="win-cursor">█</span>
                </div>

                {data.output && (
                  <div className="win-terminal-output">
                    <pre>{data.output}</pre>
                  </div>
                )}

                <div className="win-terminal-actions">
                  <button 
                    type="button" 
                    className="win-copy-btn"
                    onClick={() => handleCopy(data.command || (detectedOS === 'macos' ? 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder' : (detectedOS === 'linux' ? 'sudo update-grub && sudo systemctl restart NetworkManager' : 'ipconfig /flushdns && netsh winsock reset')))}
                  >
                    {copied ? '✅ Copied to Clipboard!' : '📋 Copy This Command'}
                  </button>
                  <span className="win-action-tip">👉 Paste with <strong>{detectedOS === 'macos' ? '⌘ + V' : 'Ctrl + V'}</strong> in your terminal</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
