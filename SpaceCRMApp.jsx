import React, { useState, useRef, useEffect } from 'react';

// Minimal thin-stroke SVG icon system (enterprise, single-color)
const Icon = ({ name, size = 20, className = '' }) => {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', className };
  switch (name) {
    case 'document':
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
        </svg>
      );
    case 'sync':
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 0-3.1 6.4" />
          <path d="M21 12v-4h-4" />
        </svg>
      );
    case 'money':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M10 9h4a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="M7 13v-6" />
          <path d="M12 17v-10" />
          <path d="M17 9v8" />
        </svg>
      );
    case 'pipeline':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="6" height="12" rx="1" />
          <rect x="10" y="3" width="4" height="17" rx="1" />
          <rect x="16" y="9" width="5" height="11" rx="1" />
        </svg>
      );
    case 'contract':
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M8 6h8" />
          <path d="M8 10h8" />
          <path d="M8 14h5" />
        </svg>
      );
    case 'info':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );
    case 'explore':
      return (
        <svg {...common}>
          <path d="M22 2L11 13" />
          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6L9 17l-5-5" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6l4 2" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...common}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M17 8l-5-5-5 5" />
          <path d="M12 3v12" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M7 10l5 5 5-5" />
          <path d="M12 15V3" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...common}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    default:
      return (
        <svg {...common}><circle cx="12" cy="12" r="10" /></svg>
      );
  }
};
import * as THREE from 'three';

// PDF Quote/Tender Extraction Component with REAL BACKEND INTEGRATION
const QuoteExtractor = () => {
  const [pdfText, setPdfText] = useState('');
  const [extractedQuotes, setExtractedQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setLoading(true);
    setError('');
    setExtractedQuotes([]);
    setPdfText('');

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      const response = await fetch('http://localhost:5000/api/extract-quotes', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setPdfText(data.text);
        setExtractedQuotes(data.quotations.map(q => ({ ...q, selected: false })));
        
        if (data.quotations.length === 0) {
          setError('No quotations found in PDF. Please ensure the PDF contains properly formatted quotations.');
        }
      } else {
        setError(data.error || 'Failed to extract quotations');
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Failed to connect to backend. Make sure the server is running on http://localhost:5000');
      setLoading(false);
    }
  };

  const toggleQuoteSelection = (id) => {
    setExtractedQuotes(extractedQuotes.map(q => 
      q.id === id ? { ...q, selected: !q.selected } : q
    ));
  };

  const selectAll = () => {
    setExtractedQuotes(extractedQuotes.map(q => ({ ...q, selected: true })));
  };

  const deselectAll = () => {
    setExtractedQuotes(extractedQuotes.map(q => ({ ...q, selected: false })));
  };

  const filteredQuotes = extractedQuotes.filter(q => {
    if (filterStatus === 'all') return true;
    return q.status.toLowerCase() === filterStatus.toLowerCase();
  });

  const formatCurrency = (amount) => {
    const num = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(num);
  };

  const getTotalValue = () => {
    return extractedQuotes
      .filter(q => q.selected)
      .reduce((sum, q) => sum + parseFloat(q.totalAmount || 0), 0);
  };

  const exportQuotes = (format) => {
    const selected = extractedQuotes.filter(q => q.selected);
    
    if (selected.length === 0) {
      alert('Please select at least one quotation to export');
      return;
    }

    let exportData, mimeType, extension;

    if (format === 'csv') {
      exportData = generateCSV(selected);
      mimeType = 'text/csv';
      extension = 'csv';
    } else if (format === 'json') {
      exportData = JSON.stringify(selected, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      exportData = generateTextExport(selected);
      mimeType = 'text/plain';
      extension = 'txt';
    }

    const blob = new Blob([exportData], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotations-${new Date().toISOString().split('T')[0]}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateCSV = (quotes) => {
    let csv = 'Quote Number,Type,Client,Project,Date,Status,Total Amount,Payment Terms,Timeline,Validity\n';
    quotes.forEach(q => {
      csv += `"${q.quoteNumber}","${q.type}","${q.client}","${q.project}","${q.date}","${q.status}","${formatCurrency(q.totalAmount)}","${q.paymentTerms}","${q.timeline}","${q.validity}"\n`;
    });
    return csv;
  };

  const generateTextExport = (quotes) => {
    let text = 'QUOTATION EXPORT\n' + '='.repeat(80) + '\n\n';
    quotes.forEach((q, i) => {
      text += `${i + 1}. ${q.type} ${q.quoteNumber}\n${'-'.repeat(80)}\n`;
      text += `Client: ${q.client}\nProject: ${q.project}\nDate: ${q.date}\n`;
      text += `Status: ${q.status}\nTotal: ${formatCurrency(q.totalAmount)}\n`;
      text += `Payment: ${q.paymentTerms}\nTimeline: ${q.timeline}\nValidity: ${q.validity}\n\n`;
      if (q.lineItems?.length > 0) {
        text += 'Line Items:\n';
        q.lineItems.forEach((item, idx) => {
          text += `  ${idx + 1}. ${item.description} - $${item.amount}\n`;
        });
      }
      text += '\n' + '='.repeat(80) + '\n\n';
    });
    return text;
  };

  return (
    <div className="quote-extractor">
      <div className="cosmic-header">
        <h1 className="glowing-title" style={{fontFamily:"'Orbitron', sans-serif",fontSize:'2.2rem',letterSpacing:'0.08em',textTransform:'uppercase'}}><Icon name="document" size={22} className="icon-inline" /> Quotation & Tender Manager</h1>
        <p className="subtitle">Upload PDF documents to extract and manage quotations</p>
        <p className="backend-status">{loading ? 'Processing...' : 'Ready to extract'}</p>
      </div>

      <div className="upload-section">
        <label className="cosmic-upload-btn">
          <input 
            type="file" 
            accept=".pdf" 
            onChange={handleFileUpload}
            disabled={loading}
            style={{ display: 'none' }}
          />
          <span>
            {loading ? 'Processing PDF...' : (<><Icon name="upload" size={18} /> Upload Quote/Tender PDF</>)}
          </span>
        </label>
        
        {error && (
          <div className="error-message">
            <Icon name="warning" size={16} /> {error}
          </div>
        )}
        
        {!error && extractedQuotes.length === 0 && !loading && (
          <div className="info-message">
            <Icon name="info" size={16} /> Upload a PDF containing quotations to get started
          </div>
        )}
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Analyzing PDF and extracting quotations...</p>
          <p className="loading-tip">This may take a few moments for large files</p>
        </div>
      )}

      {extractedQuotes.length > 0 && (
        <>
          <div className="stats-dashboard">
            <div className="stat-card">
              <div className="stat-icon"><Icon name="chart" size={20} /></div>
              <div className="stat-value">{extractedQuotes.length}</div>
              <div className="stat-label">Quotations Found</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon"><Icon name="check" size={20} /></div>
              <div className="stat-value">
                {extractedQuotes.filter(q => q.status === 'APPROVED').length}
              </div>
              <div className="stat-label">Approved</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon"><Icon name="clock" size={20} /></div>
              <div className="stat-value">
                {extractedQuotes.filter(q => q.status === 'PENDING').length}
              </div>
              <div className="stat-label">Pending</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon"><Icon name="money" size={20} /></div>
              <div className="stat-value">
                {formatCurrency(
                  extractedQuotes.reduce((sum, q) => sum + parseFloat(q.totalAmount || 0), 0)
                )}
              </div>
              <div className="stat-label">Total Value</div>
            </div>
          </div>

          <div className="controls-section">
            <div className="filter-section">
              <button 
                className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                onClick={() => setFilterStatus('all')}
              >
                All ({extractedQuotes.length})
              </button>
              <button 
                className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                onClick={() => setFilterStatus('pending')}
              >
                Pending ({extractedQuotes.filter(q => q.status === 'PENDING').length})
              </button>
              <button 
                className={`filter-btn ${filterStatus === 'approved' ? 'active' : ''}`}
                onClick={() => setFilterStatus('approved')}
              >
                Approved ({extractedQuotes.filter(q => q.status === 'APPROVED').length})
              </button>
              <button 
                className={`filter-btn ${filterStatus === 'submitted' ? 'active' : ''}`}
                onClick={() => setFilterStatus('submitted')}
              >
                Submitted ({extractedQuotes.filter(q => q.status === 'SUBMITTED').length})
              </button>
            </div>

            <div className="selection-controls">
              <button className="control-btn" onClick={selectAll}><Icon name="check" size={16} /> Select All</button>
              <button className="control-btn" onClick={deselectAll}><Icon name="check" size={16} /> Deselect All</button>
            </div>
          </div>

          <div className="quotes-grid">
            {filteredQuotes.map(quote => (
              <div 
                key={quote.id} 
                className={`quote-card ${quote.selected ? 'selected' : ''}`}
                onClick={() => toggleQuoteSelection(quote.id)}
              >
                <div className="quote-header">
                  <div className="quote-type-badge">{quote.type}</div>
                  <div className="quote-number">{quote.quoteNumber}</div>
                  <div className={`status-badge status-${quote.status.toLowerCase()}`}>
                    {quote.status}
                  </div>
                </div>

                <div className="quote-body">
                  <div className="quote-field">
                    <span className="field-label">Client:</span>
                    <span className="field-value">{quote.client}</span>
                  </div>
                  
                  <div className="quote-field">
                    <span className="field-label">Project:</span>
                    <span className="field-value">{quote.project}</span>
                  </div>

                  <div className="quote-field">
                    <span className="field-label">Date:</span>
                    <span className="field-value">{quote.date}</span>
                  </div>

                  {quote.lineItems && quote.lineItems.length > 0 && (
                    <div className="line-items">
                      <div className="field-label">Line Items:</div>
                      <ul>
                        {quote.lineItems.slice(0, 3).map((item, idx) => (
                          <li key={idx}>
                            {item.description} - <strong>${item.amount}</strong>
                          </li>
                        ))}
                        {quote.lineItems.length > 3 && (
                          <li className="more-items">+{quote.lineItems.length - 3} more items</li>
                        )}
                      </ul>
                    </div>
                  )}

                  <div className="quote-footer-info">
                    <div className="quote-field">
                      <span className="field-label"><Icon name="money" size={14} /> Total:</span>
                      <span className="field-value total-amount">
                        {formatCurrency(quote.totalAmount)}
                      </span>
                    </div>
                    
                    <div className="quote-field">
                      <span className="field-label">⏱️ Timeline:</span>
                      <span className="field-value">{quote.timeline}</span>
                    </div>
                    
                    <div className="quote-field">
                      <span className="field-label">💳 Payment:</span>
                      <span className="field-value">{quote.paymentTerms}</span>
                    </div>
                    
                    <div className="quote-field">
                      <span className="field-label">📅 Validity:</span>
                      <span className="field-value">{quote.validity}</span>
                    </div>
                  </div>
                </div>

                <div className="selection-indicator">
                  {quote.selected ? '✓ Selected' : 'Click to select'}
                </div>
              </div>
            ))}
          </div>

          {extractedQuotes.some(q => q.selected) && (
            <div className="export-section">
              <div className="export-summary">
                <h3>Selected: {extractedQuotes.filter(q => q.selected).length} quotations</h3>
                <p className="total-selected-value">
                  Total Value: {formatCurrency(getTotalValue())}
                </p>
              </div>
              
              <div className="export-buttons">
                <button className="cosmic-btn export-btn" onClick={() => exportQuotes('text')}>
                  <Icon name="document" size={16} /> Export as Text
                </button>
                <button className="cosmic-btn export-btn csv-btn" onClick={() => exportQuotes('csv')}>
                  <Icon name="chart" size={16} /> Export as CSV
                </button>
                <button className="cosmic-btn export-btn json-btn" onClick={() => exportQuotes('json')}>
                  <Icon name="download" size={16} /> Export as JSON
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {pdfText && extractedQuotes.length > 0 && (
        <div className="text-preview">
          <h3><Icon name="document" size={18} /> Raw PDF Content</h3>
          <button 
            className="toggle-preview-btn"
            onClick={(e) => {
              const content = e.target.nextElementSibling;
              content.classList.toggle('expanded');
              e.target.textContent = content.classList.contains('expanded') 
                ? 'Hide Full Text' 
                : 'Show Full Text';
            }}
          >
            Show Full Text
          </button>
          <pre className="pdf-content">{pdfText.substring(0, 2000)}...</pre>
        </div>
      )}
    </div>
  );
};

// Simple JS typewriter that loops
const Typewriter = ({ text = '', speed = 80, startDelay = 200 }) => {
  const [pos, setPos] = useState(0);
  useEffect(() => {
    let mounted = true;
    const startTimer = setTimeout(() => {
      const tick = () => {
        setPos(p => {
          if (!mounted) return p;
          if (p < text.length) {
            setTimeout(tick, speed);
            return p + 1;
          }
          return p; // stop at end
        });
      };
      tick();
    }, startDelay);

    return () => { mounted = false; clearTimeout(startTimer); };
  }, [text, speed, startDelay]);

  return (
    <span className="typewriter">
      <span className="type-text">{text.slice(0, pos)}</span>
      <span className="type-caret">▌</span>
    </span>
  );
};

// Main Space CRM App
const SpaceCRMApp = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const canvasRef = useRef(null);
  const [selectedTerm, setSelectedTerm] = useState(null);

  const crmTerms = [
    {
      id: 'quotations',
      title: 'Quotations',
      icon: 'money',
      description: 'Formal pricing proposals sent to potential clients. Track quotation status, validity periods, and conversion rates.',
      details: [
        'Create professional quotations with line items and pricing',
        'Track quotation status: Draft, Sent, Approved, Rejected',
        'Set validity periods and automatic expiry reminders',
        'Convert approved quotations to invoices instantly',
        'Monitor win rates and quotation performance metrics',
        'Version control for revised quotations'
      ]
    },
    {
      id: 'tenders',
      title: 'Tenders',
      icon: 'document',
      description: 'Competitive bidding documents for large contracts. Manage submission deadlines, requirements, and compliance documentation.',
      details: [
        'Track tender opportunities and deadlines',
        'Manage complex multi-stage tender processes',
        'Store compliance documents and certifications',
        'Collaborate with teams on tender responses',
        'Monitor tender success rates and ROI',
        'Maintain tender document libraries'
      ]
    },
    {
      id: 'opportunities',
      title: 'Opportunities',
      icon: 'chart',
      description: 'Potential sales deals in your pipeline. Link opportunities to quotations and track progression from lead to close.',
      details: [
        'Manage sales pipeline from initial contact to close',
        'Assign probability scores and expected close dates',
        'Link multiple quotations to single opportunities',
        'Track deal stages: Prospecting, Qualification, Proposal, Negotiation, Closed',
        'Forecast revenue based on pipeline health',
        'Analyze win/loss reasons for continuous improvement'
      ]
    },
    {
      id: 'crq',
      title: 'Change Requests (CRQ)',
      icon: 'sync',
      description: 'Formal requests to modify contracts, pricing, or service terms. Essential for contract lifecycle management.',
      details: [
        'Document all contract modification requests',
        'Track approval workflows and stakeholder sign-offs',
        'Link CRQs to original quotations and contracts',
        'Manage pricing changes and scope adjustments',
        'Maintain compliance with change management policies',
        'Generate revised quotations from approved CRQs'
      ]
    },
    {
      id: 'pipeline',
      title: 'Billing Pipeline',
      icon: 'pipeline',
      description: 'End-to-end view of your revenue flow from quotation to payment. Monitor quotation conversion and payment cycles.',
      details: [
        'Visualize quotation-to-invoice conversion rates',
        'Track payment collection timelines',
        'Identify bottlenecks in the billing process',
        'Monitor Days Sales Outstanding (DSO)',
        'Forecast cash flow based on pending quotations',
        'Generate billing pipeline reports for stakeholders'
      ]
    },
    {
      id: 'contracts',
      title: 'Contracts & Agreements',
      icon: 'contract',
      description: 'Legal agreements tied to approved quotations. Manage contract terms, renewals, and compliance requirements.',
      details: [
        'Store contracts linked to quotations and opportunities',
        'Track contract start dates, renewals, and expirations',
        'Set automated renewal reminders',
        'Manage SLAs and performance commitments',
        'Document contract amendments and addendums',
        'Ensure compliance with contract terms'
      ]
    }
  ];

  useEffect(() => {
    if (!canvasRef.current) return;

    // Three.js Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });

    // keep canvas transparent and avoid clear flashes
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.setClearAlpha(0);

    // Create a subtle, more realistic starfield
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 8000;
    const starPositions = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const r = 1000;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      starPositions[i3 + 0] = Math.sin(phi) * Math.cos(theta) * r;
      starPositions[i3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      starPositions[i3 + 2] = Math.cos(phi) * r - 400;
      starSizes[i] = Math.random() * 1.2 + 0.2;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));

    const starMaterial = new THREE.PointsMaterial({
      size: 1.0,
      transparent: true,
      opacity: 0.85,
      color: 0xffffff,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Very subtle nebula/volumetric haze (muted colors)
    const createNebula = (hue, x, y, z, scale = 1) => {
      const geometry = new THREE.IcosahedronGeometry(60 * scale, 2);
      const material = new THREE.MeshBasicMaterial({
        color: hue,
        transparent: true,
        opacity: 0.02,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const nebula = new THREE.Mesh(geometry, material);
      nebula.position.set(x, y, z);
      return nebula;
    };

    const nebulas = [
      createNebula(0x2b3150, -140, 60, -260, 1.6),
      createNebula(0x1b2a3a, 120, -40, -240, 1.2)
    ];

    nebulas.forEach(n => scene.add(n));

    // small subtle glowing points to add depth (very muted)
    const orbs = [];
    const orbCount = 12;
    for (let i = 0; i < orbCount; i++) {
      const geometry = new THREE.SphereGeometry(Math.random() * 1.2 + 0.4, 16, 16);
      const material = new THREE.MeshBasicMaterial({
        color: 0xdfefff,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const orb = new THREE.Mesh(geometry, material);
      orb.position.x = (Math.random() - 0.5) * 300;
      orb.position.y = (Math.random() - 0.5) * 300;
      orb.position.z = (Math.random() - 0.5) * 300 - 100;
      orb.userData = { velocity: { x: (Math.random() - 0.5) * 0.06, y: (Math.random() - 0.5) * 0.06, z: (Math.random() - 0.5) * 0.03 } };
      orbs.push(orb);
      scene.add(orb);
    }

    camera.position.z = 50;

    // Animation
    let mouseX = 0;
    let mouseY = 0;
    let time = 0;

    const onMouseMove = (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', onMouseMove);

    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.001;

      stars.rotation.x += 0.0001;
      stars.rotation.y += 0.0002;

      nebulas.forEach((nebula, index) => {
        nebula.rotation.z += 0.0005 * (index + 1);
        const scale = 1 + Math.sin(time * 2 + index) * 0.1;
        nebula.scale.set(scale, scale, scale);
      });

      orbs.forEach((orb, index) => {
        orb.rotation.x += 0.002;
        orb.rotation.y += 0.003;
        
        orb.position.x += orb.userData.velocity.x;
        orb.position.y += orb.userData.velocity.y;
        orb.position.z += orb.userData.velocity.z;
        
        ['x', 'y', 'z'].forEach(axis => {
          if (Math.abs(orb.position[axis]) > 150) {
            orb.userData.velocity[axis] *= -1;
          }
        });
        
        const scale = 1 + Math.sin(time * 3 + index) * 0.2;
        orb.scale.set(scale, scale, scale);
      });

      camera.position.x += (mouseX * 10 - camera.position.x) * 0.05;
      camera.position.y += (mouseY * 10 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [currentPage]);

  return (
    <div className="app-container">
      <canvas ref={canvasRef} className="space-canvas" />
      
      <nav className="cosmic-navbar">
        <div className="nav-brand">
          {currentPage === 'home' ? 'Cosmic CRM Universe' : 'Quote Manager'}
        </div>
        <div className="nav-links">
          {currentPage === 'home' ? (
            <button 
              className="cosmic-btn"
              onClick={() => setCurrentPage('quotes')}
            >
              <Icon name="document" size={16} className="icon-inline" /> Quote Extractor
            </button>
          ) : (
            <button 
              className="cosmic-btn"
              onClick={() => setCurrentPage('home')}
            >
              <Icon name="explore" size={14} className="icon-inline" /> Back to CRM
            </button>
          )}
        </div>
      </nav>

      {currentPage === 'home' && (
        <div className="content-overlay">
          <div className="space-particles" aria-hidden />
          <div className="hero-section">
            <h1 className="main-title">
              <span className="glowing-text">Billing Pipeline CRM</span>
            </h1>
            <p className="hero-subtitle">
              Master quotations, tenders, and revenue management in one cosmic platform
            </p>
          </div>

          <div className="terms-grid">
            {crmTerms.map(term => (
              <div
                key={term.id}
                className="term-card"
                onClick={() => setSelectedTerm(term)}
              >
                  <div className="term-content" onMouseMove={(e) => {
                    const el = e.currentTarget.closest('.term-card');
                    const rect = el.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    const tiltX = (y * 10).toFixed(2);
                    const tiltY = (x * -10).toFixed(2);
                    el.style.transform = `translateZ(8px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
                    el.style.boxShadow = `0 20px 60px rgba(3,6,20,0.6), 0 0 40px rgba(76,201,240,0.04)`;
                  }} onMouseLeave={(e) => {
                    const el = e.currentTarget.closest('.term-card');
                    el.style.transform = '';
                    el.style.boxShadow = '';
                  }}>
                    <div className="term-icon"><Icon name={term.icon} size={22} /></div>
                    <h3 className="term-title"><Typewriter text={term.title} speed={65} startDelay={120} /></h3>
                    <p className="term-description">{term.description}</p>
                    <button className="explore-btn"><Icon name="explore" size={14} className="icon-inline"/> Explore</button>
                  </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentPage === 'quotes' && (
        <div className="content-overlay">
          <div className="space-particles" aria-hidden />
          <QuoteExtractor />
        </div>
      )}

      {selectedTerm && (
        <div className="modal-overlay" onClick={() => setSelectedTerm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedTerm(null)}>×</button>
            
            <div className="modal-header">
              <h2>{selectedTerm.title}</h2>
            </div>

            <div className="modal-body">
              <p className="modal-description">{selectedTerm.description}</p>

              <div className="details-section">
                <h3>Key Capabilities:</h3>
                <ul>
                  {selectedTerm.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          overflow-x: hidden;
        }

        .app-container {
          position: relative;
          min-height: 100vh;
          background: #000000;
          color: #ffffff;
        }

        .space-canvas {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
        }

        .cosmic-navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem 2rem;
          background: rgba(255,255,255,0.02);
          backdrop-filter: blur(8px) saturate(120%);
          border-bottom: 1px solid rgba(255,255,255,0.03);
          z-index: 100;
          color: rgba(230,240,255,0.95);
        }

        .nav-brand {
          font-size: 1.4rem;
          font-weight: 600;
          color: rgba(230,240,255,0.95);
          font-family: 'Space Grotesk', sans-serif;
        }

        .cosmic-btn {
          padding: 0.6rem 1.2rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px;
          color: rgba(230,240,255,0.95);
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          box-shadow: 0 6px 18px rgba(3,6,23,0.6);
        }

        .cosmic-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(3,6,23,0.7);
          background: rgba(255,255,255,0.045);
        }

        .cosmic-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .content-overlay {
          position: relative;
          z-index: 10;
          padding-top: 100px;
          min-height: 100vh;
        }

        .hero-section {
          text-align: center;
          padding: 3rem 2rem;
          margin-bottom: 2rem;
        }

        .main-title {
          font-size: 4rem;
          margin-bottom: 1rem;
          line-height: 1.2;
          font-family: 'Orbitron', sans-serif;
        }

        .glowing-text {
          color: rgba(230,240,255,0.98);
          text-shadow: 0 0 18px rgba(120,140,200,0.12);
          letter-spacing: 0.4px;
        }

        /* Typewriter styling used on titles and loaders */
        .typewriter { display: inline-flex; align-items: center; gap: 8px; font-family: 'Share Tech Mono', monospace; color: #fff; }
        .type-text { color: #ffffff; font-weight: 600; text-shadow: 0 0 10px rgba(255,255,255,0.06); }
        .type-caret { color: var(--text-soft); opacity: 1; animation: blink 1s steps(2, start) infinite; }

        /* Icon color and spacing */
        .icon-inline { display: inline-block; vertical-align: middle; margin-right: 0.6rem; color: var(--accent-blue); }
        .term-icon svg, .stat-icon svg, .export-btn svg, .cosmic-upload-btn svg { color: var(--accent-blue); }
        .term-icon { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 8px; background: rgba(255,255,255,0.015); }
        @keyframes blink { 50% { opacity: 0.0; } }

        /* 3D card tilt + cyber-funk shadows */
        .term-card { perspective: 1200px; transform-style: preserve-3d; transition: transform 0.22s ease, box-shadow 0.22s ease; }
        .term-card:hover { transform: translateY(-8px); }

        .term-content { position: relative; z-index: 2; }

        /* Neon/cyber loader */
        .spinner {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: conic-gradient(from 0deg, rgba(255,255,255,0.06), rgba(255,255,255,0.18));
          box-shadow: 0 6px 30px rgba(60,120,255,0.06), 0 0 40px rgba(120,80,255,0.04) inset;
          animation: spinfast 1.4s linear infinite, neonpulse 2.8s ease-in-out infinite;
          margin: 0 auto 1.5rem;
        }

        @keyframes spinfast { to { transform: rotate(360deg); } }
        @keyframes neonpulse { 0%,100%{ filter: drop-shadow(0 0 4px rgba(255,255,255,0.02)); } 50%{ filter: drop-shadow(0 0 14px rgba(120,90,255,0.06)); } }

        /* card deep shadows and glass reset */
        .term-card, .quote-card, .stat-card { will-change: transform; backface-visibility: hidden; }

        @keyframes shimmer {
          to {
            background-position: 200% center;
          }
        }

        .hero-subtitle {
          font-size: 1.3rem;
          color: #cbd5e1;
          font-weight: 300;
        }

        /* Animated divider */
        .section-divider { height: 1px; background: linear-gradient(90deg, transparent, var(--accent-blue), transparent); margin: 1.6rem 0; opacity: 0.9; }

        /* floating micro-particles */
        .space-particles { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
        .space-particles::before,
        .space-particles::after {
          content: '';
          position: absolute;
          width: 100%; height: 100%;
          background-image: radial-gradient(rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 60px 60px;
          opacity: 0.06;
          transform: translateY(0);
          animation: drift 30s linear infinite;
        }
        .space-particles::after { background-size: 120px 120px; opacity: 0.03; animation-direction: reverse; }
        @keyframes drift { to { transform: translateY(-30px); } }

        .terms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
          gap: 2rem;
          padding: 2rem 3rem 4rem;
          max-width: 1600px;
          margin: 0 auto;
        }


        .term-card {
          background: rgba(255, 255, 255, 0.04);
          backdrop-filter: blur(18px) saturate(120%);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          padding: 2rem;
          cursor: pointer;
          transition: transform 0.22s ease, box-shadow 0.22s ease;
          position: relative;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.02);
        }

        .term-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
          opacity: 0;
          transition: opacity 0.4s ease;
        }

        .term-card:hover {
          transform: translateY(-8px);
          border-color: rgba(255,255,255,0.06);
          box-shadow: 0 18px 60px rgba(2,8,22,0.6);
        }

        .term-card:hover::before {
          opacity: 1;
        }

        .term-icon { font-size: 2.6rem; margin-bottom: 0.6rem; z-index: 2; }
        .term-title {
          font-family: 'Orbitron', sans-serif;
          font-weight: 600;
          font-size: 1.4rem;
          margin-bottom: 0.4rem;
          color: var(--text-soft);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          z-index: 2;
        }

        .term-description {
          color: #cbd5e1;
          line-height: 1.7;
          margin-bottom: 1.5rem;
          position: relative;
          z-index: 1;
          font-size: 1.05rem;
        }

        .explore-btn {
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.4);
          padding: 0.8rem 2rem;
          border-radius: 50px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          z-index: 1;
          font-size: 1rem;
          font-weight: 500;
        }

        .explore-btn:hover {
          background: rgba(99, 102, 241, 0.4);
          border-color: #6366f1;
          transform: translateX(5px);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.88);
          backdrop-filter: blur(12px) saturate(0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 2rem;
        }

        .modal-content {
          background: 
            radial-gradient(circle at 30% 50%, rgba(76,201,240,0.04) 0%, transparent 50%),
            linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px);
          border: 1px solid rgba(76,201,240,0.12);
          border-radius: 12px;
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          box-shadow: 
            0 0 60px rgba(76,201,240,0.08),
            0 0 120px rgba(76,201,240,0.04),
            0 40px 160px rgba(2,6,20,0.8),
            inset 0 1px 0 rgba(255,255,255,0.08),
            inset 0 -1px 20px rgba(76,201,240,0.02);
          transform: perspective(2000px) rotateX(0deg);
        }

        /* Holographic depth layer */
        .modal-content::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 12px;
          background: 
            radial-gradient(circle at 50% 0%, rgba(76,201,240,0.06) 0%, transparent 60%),
            radial-gradient(circle at 50% 100%, rgba(76,201,240,0.03) 0%, transparent 60%);
          pointer-events: none;
          z-index: 1;
        }

        .close-btn {
          position: absolute;
          top: 1.5rem;
          right: 1.5rem;
          background: rgba(76,201,240,0.08);
          border: 1px solid rgba(76,201,240,0.2);
          color: var(--accent-blue);
          font-size: 2rem;
          width: 45px;
          height: 45px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.28s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        .close-btn:hover {
          background: rgba(76,201,240,0.15);
          border-color: rgba(76,201,240,0.4);
          box-shadow: 0 0 20px rgba(76,201,240,0.15);
          transform: rotate(90deg);
        }

        .modal-header {
          padding: 2.4rem 3rem 1.2rem;
          text-align: center;
          border-bottom: 1px solid rgba(76,201,240,0.12);
          position: relative;
          z-index: 2;
        }

        .modal-header h2 {
          font-family: 'Orbitron', sans-serif;
          font-size: 2.4rem;
          font-weight: 700;
          color: var(--text-soft);
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin: 0;
          text-shadow: 0 0 20px rgba(76,201,240,0.12);
        }

        .modal-body {
          padding: 2rem 3rem 3rem;
          position: relative;
          z-index: 2;
        }

        .modal-description {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 1rem;
          line-height: 1.8;
          color: rgba(230,240,255,0.88);
          margin-bottom: 2.2rem;
          text-align: left;
          font-weight: 400;
        }

        .details-section h3 {
          font-family: 'Orbitron', sans-serif;
          color: var(--accent-blue);
          margin-bottom: 1.6rem;
          margin-top: 2rem;
          font-size: 1.2rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          font-weight: 600;
        }

        .details-section ul {
          list-style: none;
          padding: 0;
        }

        .details-section li {
          padding: 1rem 0;
          padding-left: 2rem;
          position: relative;
          line-height: 1.8;
          color: rgba(230,240,255,0.85);
          font-size: 0.98rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .details-section li::before {
          content: '▸';
          position: absolute;
          left: 0;
          color: var(--accent-blue);
          font-size: 1rem;
          opacity: 0.8;
        }

        /* Quote Extractor Styles */
        .quote-extractor {
          max-width: 1400px;
          margin: 0 auto;
          padding: 2rem 3rem 4rem;
        }

        .cosmic-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .glowing-title {
          font-size: 3.5rem;
          margin-bottom: 1rem;
          background: linear-gradient(45deg, #6366f1, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          font-size: 1.3rem;
          color: #94a3b8;
          margin-bottom: 0.5rem;
        }

        .backend-status {
          font-size: 1rem;
          color: #10b981;
          margin-top: 0.5rem;
        }

        .upload-section {
          text-align: center;
          margin: 3rem 0;
        }

        .cosmic-upload-btn {
          display: inline-block;
          padding: 1.2rem 2.8rem;
          background: rgba(76, 201, 240, 0.08);
          backdrop-filter: blur(18px);
          border: 2px solid rgba(76, 201, 240, 0.25);
          border-radius: 15px;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.23, 1, 0.320, 1);
          box-shadow: 0 8px 32px rgba(76, 201, 240, 0.15), inset 0 1px 2px rgba(255,255,255,0.1);
          position: relative;
        }

        .cosmic-upload-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(600px at 50% 0%, rgba(76,201,240,0.08), transparent 80%);
          border-radius: 15px;
          pointer-events: none;
        }

        .cosmic-upload-btn:hover {
          background: rgba(76, 201, 240, 0.12);
          border-color: rgba(76, 201, 240, 0.4);
          box-shadow: 0 12px 48px rgba(76, 201, 240, 0.2), inset 0 1px 2px rgba(255,255,255,0.15);
          transform: translateY(-2px);
        }

        .cosmic-upload-btn span {
          font-size: 1.3rem;
          font-weight: 600;
          color: white;
        }

        .error-message {
          margin-top: 1.5rem;
          padding: 1rem 2rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.4);
          border-radius: 15px;
          color: #f87171;
          display: inline-block;
          max-width: 600px;
        }

        .info-message {
          margin-top: 1.5rem;
          padding: 1rem 2rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.4);
          border-radius: 15px;
          color: #60a5fa;
          display: inline-block;
        }

        .loading {
          text-align: center;
          padding: 4rem;
        }

        .spinner {
          width: 60px;
          height: 60px;
          border: 5px solid rgba(99, 102, 241, 0.2);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1.5rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-tip {
          color: #94a3b8;
          font-size: 0.9rem;
          margin-top: 0.5rem;
        }

        .stats-dashboard {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          margin: 3rem 0;
        }

        .stat-card {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(14px);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px;
          padding: 1.6rem;
          text-align: center;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          box-shadow: 0 14px 36px rgba(0,0,0,0.6);
        }

        .stat-card:hover { transform: translateY(-6px); box-shadow: 0 22px 60px rgba(2,6,20,0.65), 0 0 30px rgba(76,201,240,0.06); }

        .stat-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: bold;
          color: #6366f1;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          color: #94a3b8;
          font-size: 1.1rem;
        }

        .controls-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          margin: 2rem 0;
        }

        .filter-section {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .filter-btn {
          padding: 0.75rem 1.8rem;
          background: rgba(76, 201, 240, 0.06);
          border: 1.5px solid rgba(76, 201, 240, 0.18);
          border-radius: 12px;
          color: rgba(230, 237, 243, 0.7);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.23, 1, 0.320, 1);
          font-size: 0.95rem;
          font-weight: 500;
          font-family: 'Space Grotesk', sans-serif;
        }

        .filter-btn:hover {
          background: rgba(76, 201, 240, 0.1);
          border-color: rgba(76, 201, 240, 0.35);
          color: var(--accent-blue);
        }

        .filter-btn.active {
          background: rgba(76, 201, 240, 0.15);
          border-color: rgba(76, 201, 240, 0.5);
          color: var(--accent-blue);
          font-weight: 600;
          box-shadow: 0 0 20px rgba(76, 201, 240, 0.25);
        }

        .selection-controls {
          display: flex;
          gap: 1rem;
        }

        .control-btn {
          padding: 0.75rem 1.8rem;
          background: rgba(76, 201, 240, 0.06);
          border: 1.5px solid rgba(76, 201, 240, 0.18);
          border-radius: 12px;
          color: rgba(230, 237, 243, 0.7);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.23, 1, 0.320, 1);
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .control-btn:hover {
          background: rgba(76, 201, 240, 0.1);
          border-color: rgba(76, 201, 240, 0.35);
          color: var(--accent-blue);
          box-shadow: 0 0 15px rgba(76, 201, 240, 0.2);
        }

        .quotes-grid {
          margin: 3rem 0;
          display: grid;
          gap: 2rem;
        }

        .quote-card {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 12px;
          padding: 1.6rem;
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          box-shadow: 0 20px 40px rgba(0,0,0,0.6);
        }

        .quote-card:hover { transform: translateY(-8px); box-shadow: 0 28px 70px rgba(2,6,20,0.7), 0 0 30px rgba(76,201,240,0.04); }

        .quote-card.selected { border-color: rgba(76,201,240,0.12); background: rgba(76,201,240,0.02); }

        .quote-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .quote-type-badge {
          padding: 0.5rem 1.2rem;
          background: rgba(76, 201, 240, 0.12);
          border: 1px solid rgba(76, 201, 240, 0.25);
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          color: var(--accent-blue);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-family: 'Orbitron', sans-serif;
        }

        .quote-number {
          font-size: 1.2rem;
          font-weight: bold;
          color: var(--accent-blue);
          flex: 1;
          font-family: 'Orbitron', sans-serif;
        }

        .status-badge {
          padding: 0.5rem 1.2rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-family: 'Orbitron', sans-serif;
          border: 1px solid;
        }

        .status-pending {
          background: rgba(76, 201, 240, 0.08);
          color: rgba(76, 201, 240, 0.7);
          border-color: rgba(76, 201, 240, 0.18);
        }

        .status-approved {
          background: rgba(76, 201, 240, 0.08);
          color: rgba(76, 201, 240, 0.7);
          border-color: rgba(76, 201, 240, 0.18);
        }

        .status-submitted {
          background: rgba(76, 201, 240, 0.08);
          color: rgba(76, 201, 240, 0.7);
          border-color: rgba(76, 201, 240, 0.18);
        }

        .quote-body {
          margin-bottom: 1rem;
        }

        .quote-field {
          margin-bottom: 1rem;
          display: flex;
          gap: 0.5rem;
        }

        .field-label {
          color: #94a3b8;
          font-weight: 500;
          min-width: 120px;
        }

        .field-value {
          color: #e2e8f0;
          flex: 1;
        }

        .total-amount {
          color: var(--accent-blue);
          font-weight: bold;
          font-size: 1.2rem;
          font-family: 'Orbitron', sans-serif;
        }

        .line-items {
          margin: 1.5rem 0;
          padding: 1rem;
          background: rgba(76, 201, 240, 0.04);
          border-radius: 10px;
          border-left: 3px solid var(--accent-blue);
        }

        .line-items ul {
          list-style: none;
          padding: 0;
          margin-top: 0.5rem;
        }

        .line-items li {
          padding: 0.5rem 0;
          color: #cbd5e1;
        }

        .more-items {
          color: #94a3b8;
          font-style: italic;
        }

        .quote-footer-info {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(99, 102, 241, 0.2);
        }

        .selection-indicator {
          text-align: right;
          color: #94a3b8;
          font-size: 0.95rem;
          margin-top: 1rem;
        }

        .quote-card.selected .selection-indicator {
          color: #6366f1;
          font-weight: bold;
        }

        .export-section {
          margin-top: 3rem;
          padding: 2rem;
          background: rgba(99, 102, 241, 0.1);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 20px;
          text-align: center;
        }

        .export-summary h3 {
          color: #6366f1;
          margin-bottom: 0.5rem;
          font-size: 1.5rem;
        }

        .total-selected-value {
          color: #ec4899;
          font-size: 1.8rem;
          font-weight: bold;
          margin-bottom: 2rem;
        }

        .export-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .export-btn {
          font-size: 1rem;
          padding: 0.9rem 2.2rem;
          background: rgba(76, 201, 240, 0.08);
          backdrop-filter: blur(18px);
          border: 1.5px solid rgba(76, 201, 240, 0.25);
          border-radius: 12px;
          color: var(--accent-blue);
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.23, 1, 0.320, 1);
          box-shadow: 0 4px 16px rgba(76, 201, 240, 0.1);
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 500;
        }

        .export-btn:hover {
          background: rgba(76, 201, 240, 0.12);
          border-color: rgba(76, 201, 240, 0.4);
          box-shadow: 0 8px 24px rgba(76, 201, 240, 0.2);
          transform: translateY(-2px);
        }

        .csv-btn {
          background: rgba(76, 201, 240, 0.08);
          border-color: rgba(76, 201, 240, 0.25);
        }

        .csv-btn:hover {
          box-shadow: 0 8px 24px rgba(76, 201, 240, 0.2);
        }

        .json-btn {
          background: rgba(76, 201, 240, 0.08);
          border-color: rgba(76, 201, 240, 0.25);
        }

        .json-btn:hover {
          box-shadow: 0 8px 24px rgba(76, 201, 240, 0.2);
        }

        .text-preview {
          margin-top: 3rem;
          background: rgba(15, 15, 35, 0.6);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 20px;
          padding: 2rem;
        }

        .text-preview h3 {
          color: #ec4899;
          margin-bottom: 1rem;
          font-size: 1.5rem;
        }

        .toggle-preview-btn {
          padding: 0.6rem 1.2rem;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.4);
          border-radius: 20px;
          color: #cbd5e1;
          cursor: pointer;
          margin-bottom: 1rem;
          transition: all 0.3s ease;
        }

        .toggle-preview-btn:hover {
          background: rgba(99, 102, 241, 0.3);
        }

        .pdf-content {
          color: #94a3b8;
          white-space: pre-wrap;
          line-height: 1.6;
          font-family: 'Courier New', monospace;
          font-size: 0.9rem;
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.5s ease;
        }

        .pdf-content.expanded {
          max-height: 2000px;
        }

        @media (max-width: 768px) {
          .main-title {
            font-size: 2.5rem;
          }

          .terms-grid {
            grid-template-columns: 1fr;
            padding: 1rem;
          }

          .cosmic-navbar {
            padding: 1rem;
            flex-direction: column;
            gap: 1rem;
          }

          .modal-content {
            margin: 1rem;
          }

          .modal-header, .modal-body {
            padding: 2rem 1.5rem;
          }

          .quote-extractor {
            padding: 1rem;
          }

          .stats-dashboard {
            grid-template-columns: 1fr;
          }

          .controls-section {
            flex-direction: column;
          }

          .export-buttons {
            flex-direction: column;
          }

          .quote-footer-info {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default SpaceCRMApp;