import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck, MapPin, X, Home, Shield, FileSearch, ArrowRight, Expand, Compass, Heart, Search, Eye, ArrowUpRight } from 'lucide-react';
import './index.css';

const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY_HERE"; 

const SectionReveal = ({ children }) => {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) entry.target.classList.add('active');
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="reveal">{children}</div>;
};

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('LANDING'); // LANDING, LAND_DETAIL, ADMIN, SELLER, PORTFOLIO, CHECKOUT
  const [lands, setLands] = useState([]);
  const [filteredLands, setFilteredLands] = useState([]);
  const [selectedLand, setSelectedLand] = useState(null);
  const [favorites, setFavorites] = useState(new Set());
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [authModal, setAuthModal] = useState({ open: false, phone: '', code: '', step: 'PHONE', roleMode: 'BUYER' });
  const [checkoutStep, setCheckoutStep] = useState(1);

  useEffect(() => {
    fetchLands();
  }, [user]);

  useEffect(() => {
    let result = lands;
    if (filterType !== 'ALL') {
      result = result.filter(v => v.land_type === filterType);
    }
    if (searchQuery.trim() !== '') {
      result = result.filter(v => 
        v.city_village.toLowerCase().includes(searchQuery.toLowerCase()) || 
        v.district.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredLands(result);
  }, [lands, filterType, searchQuery]);

  const fetchLands = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/lands');
      const data = await res.json();
      setLands(data);
    } catch (e) {
      console.error("Fetch failed", e);
      // Dummy data for demo if backend is not running
      setLands([
        { id: 1, city_village: 'Pune Highlands', district: 'Pune', asking_price: 25000000, area_sqft: 45000, land_type: 'RESIDENTIAL', image: '/residential_land.png' },
        { id: 2, city_village: 'Nashik Agri-Valley', district: 'Nashik', asking_price: 18000000, area_sqft: 80000, land_type: 'AGRICULTURAL', image: '/agri_land.png' },
        { id: 3, city_village: 'Nagpur Orchards', district: 'Nagpur', asking_price: 35000000, area_sqft: 120000, land_type: 'AGRICULTURAL', image: '/agri_land.png' },
        { id: 4, city_village: 'Coastal Retreat', district: 'Raigad', asking_price: 45000000, area_sqft: 20000, land_type: 'RESIDENTIAL', image: '/hero_bg.png' }
      ]);
    }
  };

  const handleSendOtp = async () => {
    setAuthModal({ ...authModal, step: 'OTP' });
  };

  const handleVerifyOtp = async () => {
    // Simplified for demo
    setUser({ id: 1, phone: authModal.phone, role: authModal.roleMode });
    setAuthModal({ open: false, phone: '', code: '', step: 'PHONE', roleMode: 'BUYER' });
  };

  const toggleFavorite = (e, landId) => {
    e.stopPropagation();
    const newFavs = new Set(favorites);
    if(newFavs.has(landId)) newFavs.delete(landId);
    else newFavs.add(landId);
    setFavorites(newFavs);
  };

  const Navbar = () => (
    <div className="navbar-wrapper">
      <nav className="navbar-pill">
        <div className="nav-logo" style={{ cursor: 'pointer' }} onClick={() => setView('LANDING')}>Graviti</div>
        <div className="nav-link" onClick={() => { setView('LANDING'); setTimeout(() => document.getElementById('listings')?.scrollIntoView({behavior: 'smooth'}), 100); }}>Discover</div>
        <div className="nav-link" onClick={() => setView('PORTFOLIO')}>Portfolio</div>
        <div className="nav-link" onClick={() => { setView('LANDING'); setTimeout(() => document.getElementById('process')?.scrollIntoView({behavior: 'smooth'}), 100); }}>Process</div>
        {user ? (
          <div className="nav-link" onClick={() => setView('PORTFOLIO')}>Account</div>
        ) : (
          <div className="btn-pill btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }} onClick={() => setAuthModal({ ...authModal, open: true, roleMode: 'BUYER' })}>
            Sign In
          </div>
        )}
      </nav>
    </div>
  );

  const Hero = () => (
    <section className="hero">
      <div className="hero-overlay" style={{ zIndex: 1, background: 'linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.5))' }}></div>
      <div className="hero-bg-anim" style={{ 
        position: 'absolute', 
        top: 0, left: 0, right: 0, bottom: 0, 
        background: 'url(/hero_bg.png) center/cover',
        zIndex: 0 
      }}></div>
      <div className="hero-content" style={{ zIndex: 2 }}>
        <SectionReveal>
          <span className="italic-serif" style={{ fontSize: '1.5rem', opacity: 0.9 }}>Your Vision, Seamlessly Realized</span>
          <h1 className="hero-title">Discover <br/> <span className="italic-serif">Prime</span> Land</h1>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <button className="btn-pill btn-teal" onClick={() => document.getElementById('listings').scrollIntoView()}>
              Explore Portfolios <ArrowRight size={18}/>
            </button>
            <button className="btn-pill btn-outline" style={{ color: 'white', borderColor: 'white' }}>
              Our Approach
            </button>
          </div>
        </SectionReveal>
      </div>
    </section>
  );

  const ProcessSection = () => (
    <section className="section process-section" id="process">
      <div className="container">
        <div className="process-grid">
          <div className="sticky-side">
            <div className="sticky-img-wrapper">
              <img src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=2670&auto=format&fit=crop" style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Process"/>
            </div>
          </div>
          <div className="scroll-side">
            <div className="process-step">
              <span className="step-num">01. Discovery</span>
              <h2 className="step-title">We identify <span className="italic-serif">the best</span></h2>
              <p style={{ fontSize: '1.2rem', opacity: 0.7 }}>We scour the landscape to find land parcels with the highest growth potential and most pristine conditions.</p>
            </div>
            <div className="process-step">
              <span className="step-num">02. Verification</span>
              <h2 className="step-title">We verify <span className="italic-serif">without hassle</span></h2>
              <p style={{ fontSize: '1.2rem', opacity: 0.7 }}>Every plot undergoes a rigorous 50-point verification check for titles, boundaries, and environmental factors.</p>
            </div>
            <div className="process-step">
              <span className="step-num">03. Realization</span>
              <h2 className="step-title">We build <span className="italic-serif">your future</span></h2>
              <p style={{ fontSize: '1.2rem', opacity: 0.7 }}>Finalize your purchase through our secure digital escrow and start building your legacy with our architectural partners.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const LandingView = () => (
    <>
      <Hero />
      
      <section className="section" id="listings">
        <div className="container">
          <SectionReveal>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '60px' }}>
              <div>
                <span className="italic-serif" style={{ fontSize: '1.2rem' }}>Featured Opportunities</span>
                <h2 style={{ fontSize: '3.5rem' }}>Our latest <span className="italic-serif">&</span> greatest</h2>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                {['ALL', 'RESIDENTIAL', 'AGRICULTURAL'].map(t => (
                  <button key={t} className={`btn-pill ${filterType === t ? 'btn-primary' : 'btn-outline'}`} 
                    style={{ padding: '8px 20px', fontSize: '0.8rem' }}
                    onClick={() => setFilterType(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </SectionReveal>

          <div className="bento-grid">
            {filteredLands.map((land, i) => (
              <div key={land.id} className="bento-item" 
                style={{ 
                  gridColumn: i % 3 === 0 ? 'span 7' : 'span 5',
                  height: i % 3 === 0 ? '500px' : '500px'
                }}
                onClick={() => { setSelectedLand(land); setView('LAND_DETAIL'); window.scrollTo(0, 0); }}>
                <img src={land.image || "/hero_bg.png"} className="bento-img" alt={land.city_village}/>
                <div className="bento-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ fontSize: '1.8rem' }}>{land.city_village}</h3>
                      <p style={{ opacity: 0.8 }}>{land.district} • {land.land_type}</p>
                    </div>
                    <div className="btn-pill btn-teal" style={{ padding: '10px' }}>
                      <ArrowUpRight size={20}/>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProcessSection />

      <section className="section" style={{ textAlign: 'center', background: '#F0F2F0' }}>
        <div className="container">
          <SectionReveal>
            <h2 style={{ fontSize: '4rem', marginBottom: '40px' }}>Ready to <span className="italic-serif">start</span> a project?</h2>
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
              <button className="btn-pill btn-primary">Yes, let's talk</button>
              <button className="btn-pill btn-teal">Yes, but in teal</button>
            </div>
          </SectionReveal>
        </div>
      </section>
    </>
  );

  const DetailView = () => (
    <section className="section" style={{ paddingTop: '150px' }}>
      <div className="container">
        <button className="btn-pill btn-outline" style={{ marginBottom: '40px' }} onClick={() => setView('LANDING')}>
          ← Back to Directory
        </button>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '80px' }}>
          <div>
            <div style={{ borderRadius: '30px', overflow: 'hidden', height: '600px', marginBottom: '40px' }}>
              <img src={selectedLand.image || "/hero_bg.png"} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Detail"/>
            </div>
            <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Full Property <span className="italic-serif">Overview</span></h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', lineHeight: '1.8' }}>
              This exceptional {selectedLand.land_type.toLowerCase()} parcel in the heart of {selectedLand.city_village} offers a unique opportunity for visionary development. Spanning {selectedLand.area_sqft} sq.ft, it combines natural beauty with strategic accessibility.
            </p>
          </div>
          <div style={{ background: 'white', padding: '50px', borderRadius: '30px', alignSelf: 'start', position: 'sticky', top: '150px' }}>
            <span className="italic-serif" style={{ fontSize: '1.2rem' }}>Exclusive Listing</span>
            <h1 style={{ fontSize: '3rem', margin: '10px 0 30px' }}>{selectedLand.city_village}</h1>
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid var(--border-light)' }}>
                <span>Area</span>
                <strong>{selectedLand.area_sqft} Sq.ft</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', borderBottom: '1px solid var(--border-light)' }}>
                <span>Price</span>
                <strong>₹ {(selectedLand.asking_price / 100000).toFixed(2)} Cr</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0' }}>
                <span>Verification</span>
                <span style={{ color: 'green', fontWeight: 600 }}>100% Secure</span>
              </div>
            </div>
            <button className="btn-pill btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setView('CHECKOUT')}>Secure & Buy Now</button>
          </div>
        </div>
      </div>
    </section>
  );

  const PortfolioView = () => (
    <section className="section" style={{ paddingTop: '150px' }}>
      <div className="container">
        <SectionReveal>
          <div style={{ textAlign: 'center', marginBottom: '80px' }}>
            <h1 style={{ fontSize: '4.5rem' }}>Your <span className="italic-serif">Portfolio</span></h1>
            <p style={{ color: 'var(--text-muted)' }}>Manage your listings, interests, and verified documents.</p>
          </div>

          {!user ? (
            <div style={{ background: 'white', padding: '80px', borderRadius: '40px', textAlign: 'center' }}>
              <Shield size={60} style={{ marginBottom: '30px', opacity: 0.2 }} />
              <h2>Access your private vault</h2>
              <p style={{ marginBottom: '40px', color: 'var(--text-muted)' }}>Sign in to manage your land portfolios and secure transactions.</p>
              <button className="btn-pill btn-primary" onClick={() => setAuthModal({ ...authModal, open: true })}>Sign In / Create Account</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '60px' }}>
              <div style={{ background: 'white', padding: '40px', borderRadius: '30px', height: 'fit-content' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                  <div style={{ width: '80px', height: '80px', background: 'var(--accent)', borderRadius: '50%', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700 }}>{user.phone.slice(-2)}</div>
                  <h3>{user.phone}</h3>
                  <p style={{ opacity: 0.5, fontSize: '0.9rem' }}>Member since 2026</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button className="btn-pill btn-outline" style={{ justifyContent: 'flex-start', border: 'none', background: 'var(--bg-light)' }}>Overview</button>
                  <button className="btn-pill btn-outline" style={{ justifyContent: 'flex-start', border: 'none' }} onClick={() => setView('SELLER')}>List New Land</button>
                  <button className="btn-pill btn-outline" style={{ justifyContent: 'flex-start', border: 'none' }}>Saved Plots</button>
                  <button className="btn-pill btn-outline" style={{ justifyContent: 'flex-start', border: 'none', color: '#e74c3c' }} onClick={() => setUser(null)}>Logout</button>
                </div>
              </div>
              <div>
                <h2 style={{ marginBottom: '30px' }}>Active Interests</h2>
                <div style={{ background: 'white', padding: '40px', borderRadius: '30px', textAlign: 'center', opacity: 0.6 }}>
                  <Search size={40} style={{ margin: '0 auto 20px' }} />
                  <p>No active land acquisitions found. Explore our directory to find your next prime investment.</p>
                  <button className="btn-pill btn-teal" style={{ marginTop: '20px' }} onClick={() => setView('LANDING')}>Browse Directory</button>
                </div>
              </div>
            </div>
          )}
        </SectionReveal>
      </div>
    </section>
  );

  const SellerView = () => (
    <section className="section" style={{ paddingTop: '150px' }}>
      <div className="container">
        <SectionReveal>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px' }}>
            <div>
              <h1 style={{ fontSize: '4rem', marginBottom: '30px' }}>List Your <span className="italic-serif">Parcel</span></h1>
              <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '50px' }}>Join our exclusive network of certified land owners. Provide precise coordinates and legal documentation to begin the verification process.</p>
              
              <div style={{ background: 'var(--bg-dark)', color: 'white', padding: '40px', borderRadius: '30px' }}>
                <h3 style={{ marginBottom: '20px', color: 'var(--accent)' }}>Why list with Graviti?</h3>
                <ul style={{ listStyle: 'none', display: 'grid', gap: '20px' }}>
                  <li>✓ 100% Transparent GIS Mapping</li>
                  <li>✓ Instant KYC & Document Verification</li>
                  <li>✓ Access to HNI & Institutional Buyers</li>
                </ul>
              </div>
            </div>
            
            <div style={{ background: 'white', padding: '60px', borderRadius: '40px', boxShadow: '0 20px 60px rgba(0,0,0,0.05)' }}>
              <h2 style={{ marginBottom: '40px' }}>Property Details</h2>
              <form onSubmit={e => { e.preventDefault(); alert('Listing submitted for verification!'); setView('PORTFOLIO'); }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                  <input className="input-field" placeholder="Latitude" type="text" required />
                  <input className="input-field" placeholder="Longitude" type="text" required />
                </div>
                <input className="input-field" placeholder="City / Village Name" style={{ marginBottom: '20px' }} required />
                <select className="input-field" style={{ marginBottom: '20px' }}>
                  <option>Residential Plot</option>
                  <option>Agricultural Land</option>
                  <option>Commercial Zone</option>
                </select>
                <input className="input-field" placeholder="Total Area (Sq.ft)" type="number" style={{ marginBottom: '20px' }} required />
                <input className="input-field" placeholder="Asking Price (INR)" type="number" style={{ marginBottom: '40px' }} required />
                
                <h3 style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Verification Documents</h3>
                <div style={{ background: 'var(--bg-light)', border: '2px dashed var(--border-light)', padding: '30px', borderRadius: '20px', textAlign: 'center', cursor: 'pointer', marginBottom: '40px' }}>
                  <FileSearch size={30} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Upload Sale Deed, 7/12 Extract, or Mutation Records (PDF/ZIP)</p>
                </div>
                
                <button className="btn-pill btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Submit Listing for Audit</button>
              </form>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );

  const CheckoutView = () => (
    <section className="section" style={{ paddingTop: '150px' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <SectionReveal>
          <div style={{ background: 'white', padding: '80px', borderRadius: '40px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '40px' }}>
              {[1, 2, 3].map(s => (
                <div key={s} style={{ width: '40px', height: '40px', borderRadius: '50%', background: checkoutStep >= s ? 'var(--bg-dark)' : 'var(--bg-light)', color: checkoutStep >= s ? 'white' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>{s}</div>
              ))}
            </div>

            {checkoutStep === 1 && (
              <>
                <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Review <span className="italic-serif">Order</span></h2>
                <div style={{ background: 'var(--bg-light)', padding: '30px', borderRadius: '20px', marginBottom: '40px', textAlign: 'left' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span>Property</span>
                    <strong>{selectedLand.city_village} Parcel</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span>Escrow Service Fee</span>
                    <strong>₹ 2.50 L</strong>
                  </div>
                  <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #ddd' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem' }}>
                    <span>Total Commitment</span>
                    <strong>₹ {(selectedLand.asking_price / 100000 + 2.5).toFixed(2)} Cr</strong>
                  </div>
                </div>
                <button className="btn-pill btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setCheckoutStep(2)}>Confirm & Proceed</button>
              </>
            )}

            {checkoutStep === 2 && (
              <>
                <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Digital <span className="italic-serif">Escrow</span></h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Initial reservation amount of ₹ 5.00 L required to lock the property for 48 hours.</p>
                <div style={{ display: 'grid', gap: '20px', marginBottom: '40px' }}>
                  <div style={{ border: '2px solid var(--bg-dark)', padding: '20px', borderRadius: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '20px' }}>
                     <Compass size={24} />
                     <div>
                        <strong>Bank Transfer / UPI</strong>
                        <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Instant verification and reservation.</p>
                     </div>
                  </div>
                </div>
                <button className="btn-pill btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setCheckoutStep(3)}>Finalize Reservation</button>
              </>
            )}

            {checkoutStep === 3 && (
              <div className="animate-fade-up">
                <ShieldCheck size={80} style={{ color: 'var(--accent-green)', margin: '0 auto 30px' }} />
                <h2 style={{ fontSize: '3rem', marginBottom: '20px' }}>Reservation <span className="italic-serif">Success</span></h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>A dedicated relationship manager will contact you within 2 hours for document exchange.</p>
                <button className="btn-pill btn-outline" onClick={() => setView('LANDING')}>Return Home</button>
              </div>
            )}
          </div>
        </SectionReveal>
      </div>
    </section>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-light)' }}>
      <Navbar />
      
      {view === 'LANDING' && <LandingView />}
      {view === 'LAND_DETAIL' && <DetailView />}
      {view === 'PORTFOLIO' && <PortfolioView />}
      {view === 'SELLER' && <SellerView />}
      {view === 'CHECKOUT' && <CheckoutView />}

      {authModal.open && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(20px)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="reveal active" style={{ background: 'white', padding: '60px', borderRadius: '40px', width: '500px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Welcome <span className="italic-serif">Back</span></h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Please enter your details to access your portal.</p>
            <input type="tel" style={{ width: '100%', padding: '20px', borderRadius: '15px', border: '1px solid #ddd', marginBottom: '20px', fontSize: '1rem', outline: 'none' }} placeholder="Mobile Number" />
            <button className="btn-pill btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleVerifyOtp}>Sign In</button>
            <button className="btn-pill btn-outline" style={{ marginTop: '20px', border: 'none' }} onClick={() => setAuthModal({ ...authModal, open: false })}>Cancel</button>
          </div>
        </div>
      )}

      <footer style={{ background: 'var(--bg-dark)', color: 'white', padding: '100px 0 50px', borderRadius: '40px 40px 0 0', marginTop: '100px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '40px', marginBottom: '60px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <h2 style={{ fontSize: '2.5rem', marginBottom: '20px' }}>Graviti</h2>
              <p style={{ opacity: 0.6, maxWidth: '300px' }}>Redefining land ownership through transparency and visionary design.</p>
            </div>
            <div>
              <h4 style={{ marginBottom: '20px' }}>Explore</h4>
              <ul style={{ listStyle: 'none', opacity: 0.6, display: 'grid', gap: '10px' }}>
                <li>Discover</li>
                <li>Portfolios</li>
                <li>Process</li>
              </ul>
            </div>
            <div>
              <h4 style={{ marginBottom: '20px' }}>Connect</h4>
              <ul style={{ listStyle: 'none', opacity: 0.6, display: 'grid', gap: '10px' }}>
                <li>Instagram</li>
                <li>LinkedIn</li>
                <li>Twitter</li>
              </ul>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border-dark)', paddingTop: '30px', display: 'flex', justifyContent: 'space-between', opacity: 0.4, fontSize: '0.9rem' }}>
            <p>© 2026 Graviti. All rights reserved.</p>
            <p>Built with hassle-free vision.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
