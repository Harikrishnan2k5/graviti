const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-Memory Database for Mocking the Postgis/Postgres Setup
const db = {
  users: [],
  otps: new Map(), // phone -> { code: '123456', expiresAt: Date, retries: 0 }
  stepUpOtps: new Map(), // session/userId -> validUntil (Date)
  lands: [
    {
      id: 'LND-001',
      seller_id: 'USR-SELLER-1',
      state: 'Maharashtra',
      district: 'Pune',
      city_village: 'Hinjewadi',
      survey_number: '104/2',
      land_type: 'RESIDENTIAL',
      asking_price: 25000000,
      price_per_sqft: 5000,
      area_sqft: 5000,
      boundary: {
        type: 'Polygon',
        coordinates: [[[73.7389, 18.5913], [73.7390, 18.5913], [73.7390, 18.5912], [73.7389, 18.5912], [73.7389, 18.5913]]]
      },
      status: 'VERIFIED',
      created_at: new Date()
    },
    {
      id: 'LND-002',
      seller_id: 'USR-SELLER-2',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city_village: 'Whitefield',
      survey_number: '202/1A',
      land_type: 'COMMERCIAL',
      asking_price: 120000000,
      price_per_sqft: 12000,
      area_sqft: 10000,
      boundary: {
        type: 'Polygon',
        coordinates: [[[77.7499, 12.9698], [77.7505, 12.9698], [77.7505, 12.9692], [77.7499, 12.9692], [77.7499, 12.9698]]]
      },
      status: 'VERIFIED',
      created_at: new Date(Date.now() - 86400000) // 1 day ago
    },
    {
      id: 'LND-003',
      seller_id: 'USR-SELLER-1',
      state: 'Tamil Nadu',
      district: 'Kanchipuram',
      city_village: 'Sriperumbudur',
      survey_number: '55/3',
      land_type: 'AGRICULTURAL',
      asking_price: 8500000,
      price_per_sqft: 500,
      area_sqft: 17000,
      boundary: {
        type: 'Polygon',
        coordinates: [[[79.9485, 12.9675], [79.9495, 12.9675], [79.9495, 12.9665], [79.9485, 12.9665], [79.9485, 12.9675]]]
      },
      status: 'VERIFIED',
      created_at: new Date(Date.now() - 172800000) // 2 days ago
    },
    {
      id: 'LND-004',
      seller_id: 'USR-SELLER-3',
      state: 'Goa',
      district: 'North Goa',
      city_village: 'Anjuna',
      survey_number: '12/1',
      land_type: 'RESIDENTIAL',
      asking_price: 45000000,
      price_per_sqft: 9000,
      area_sqft: 5000,
      boundary: {
        type: 'Polygon',
        coordinates: [[[73.7410, 15.5810], [73.7420, 15.5810], [73.7420, 15.5800], [73.7410, 15.5800], [73.7410, 15.5810]]]
      },
      status: 'VERIFIED',
      created_at: new Date()
    }
  ],
  documents: [
    {
      id: 'DOC-001',
      land_id: 'LND-001',
      document_type: 'SALE_DEED',
      encrypted_s3_url: 's3://bucket/encrypted-deed.pdf',
      uploaded_at: new Date()
    }
  ],
  audit_logs: []
};

// -----------------------------------------------------
// 🔐 AUTHENTICATION & SECURITY (NO PASSWORDS)
// -----------------------------------------------------

// Helper: Check Rate Limits and expiry
const checkRateLimit = (phone) => {
  const record = db.otps.get(phone);
  if (record && record.retries >= 3) return false;
  return true;
};

app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!checkRateLimit(phone)) return res.status(429).json({ error: 'Max OTP retries exceeded. Try again later.' });

  const otpCode = '123456'; // Mocked OTP
  const expiresAt = new Date(Date.now() + 5 * 60000); // 5 minutes expiry
  
  const existing = db.otps.get(phone) || { retries: 0 };
  db.otps.set(phone, { code: otpCode, expiresAt, retries: existing.retries + 1 });
  
  // Log Mock SMS gateway logic
  console.log(`[SMS Gateway] Sent OTP ${otpCode} to ${phone}`);
  res.json({ success: true, message: 'OTP sent successfully (Mocked to 123456)' });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, code, requestedRole = 'BUYER' } = req.body;
  const record = db.otps.get(phone);

  if (!record || record.code !== code || new Date() > record.expiresAt) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  // Clear OTP
  db.otps.delete(phone);

  // Mock JWT/Session Creation
  let user = db.users.find(u => u.phone === phone);
  if (!user) {
    user = {
      id: `USR-${Date.now()}`,
      phone,
      role: requestedRole,
      is_verified: requestedRole === 'BUYER', // Sellers need admin KYC verification
      kyc_status: 'PENDING',
      kyc_consent_timestamp: new Date()
    };
    db.users.push(user);
  }

  const token = Buffer.from(JSON.stringify(user)).toString('base64'); // Mock JWT
  res.json({ token, user, message: 'Login successful' });
});

app.post('/api/auth/step-up-otp', (req, res) => {
  const { phone, code, userId } = req.body;
  // In production, verify actual Step-Up OTP sequence here
  db.stepUpOtps.set(userId, new Date(Date.now() + 15 * 60000)); // Valid for 15 mins
  res.json({ success: true, message: 'Step-Up Verification Complete. High privilege access granted.' });
});

// Middleware for Step-Up Verification
const requireStepUp = (req, res, next) => {
  const userId = req.headers['x-user-id']; // Extract from mock JWT
  const validUntil = db.stepUpOtps.get(userId);
  if (!validUntil || new Date() > validUntil) {
    return res.status(403).json({ error: 'Step-Up OTP required for this action', code: 'STEP_UP_REQUIRED' });
  }
  next();
};

// -----------------------------------------------------
// 🗺️ LAND DISCOVERY API (PUBLIC/BUYER)
// -----------------------------------------------------

app.get('/api/lands', (req, res) => {
  // Only return verified lands publicly
  const verifiedLands = db.lands.filter(l => l.status === 'VERIFIED');
  res.json(verifiedLands);
});

// -----------------------------------------------------
// 🧾 LAND DETAILS FORM API (SELLER)
// -----------------------------------------------------

app.post('/api/lands', requireStepUp, (req, res) => {
  const { 
    seller_id, state, district, city_village, survey_number, 
    land_type, asking_price, area_sqft, boundary_geojson 
  } = req.body;

  // Prevent Duplicates
  const exists = db.lands.some(l => l.city_village === city_village && l.survey_number === survey_number);
  if (exists) return res.status(400).json({ error: 'Plot already listed' });

  const price_per_sqft = area_sqft ? asking_price / area_sqft : 0;
  
  const newLand = {
    id: `LND-${Date.now()}`,
    seller_id,
    state, district, city_village, survey_number,
    land_type, asking_price, price_per_sqft, area_sqft,
    boundary: boundary_geojson,
    status: 'PENDING_VERIFICATION',
    created_at: new Date()
  };
  
  db.lands.push(newLand);
  res.json({ success: true, land: newLand });
});

// Update Price (Requires Step-Up OTP)
app.put('/api/lands/:id/price', requireStepUp, (req, res) => {
  const land = db.lands.find(l => l.id === req.params.id);
  if (!land) return res.status(404).json({ error: 'Not found' });
  land.asking_price = req.body.newPrice;
  land.price_per_sqft = land.asking_price / land.area_sqft;
  res.json({ success: true, message: 'Price updated securely', land });
});

// -----------------------------------------------------
// 📂 DOCUMENT UPLOAD & VIEWER (ADMIN ONLY)
// -----------------------------------------------------

app.post('/api/documents/upload', requireStepUp, (req, res) => {
  const { land_id, document_type } = req.body; // Mock file upload body
  const doc = {
    id: `DOC-${Date.now()}`,
    land_id,
    document_type,
    encrypted_s3_url: `s3://secure-vault/enc_${Date.now()}.pdf`,
    uploaded_at: new Date()
  };
  db.documents.push(doc);
  res.json({ success: true, document: doc });
});

app.get('/api/admin/documents/:land_id', (req, res) => {
  const adminId = req.headers['x-admin-id'];
  if (!adminId) return res.status(401).json({ error: 'Admin access required' });

  // Audit Log Entry
  db.audit_logs.push({
    id: `AUD-${Date.now()}`,
    admin_id: adminId,
    action: 'VIEW_DOCUMENTS',
    target_id: req.params.land_id,
    timestamp: new Date()
  });

  const docs = db.documents.filter(d => d.land_id === req.params.land_id);
  res.json({ success: true, documents: docs, message: 'Access logged.' });
});

// -----------------------------------------------------
// 🧑‍⚖️ ADMIN DASHBOARD ACTIONS
// -----------------------------------------------------

app.put('/api/admin/lands/:id/verify', (req, res) => {
  const { status, reason } = req.body; // VERIFIED or REJECTED
  const land = db.lands.find(l => l.id === req.params.id);
  if (!land) return res.status(404).json({ error: 'Land not found' });

  if (status === 'REJECTED' && !reason) {
    return res.status(400).json({ error: 'Rejection reason is mandatory.' });
  }

  land.status = status;
  land.rejection_reason = reason;

  db.audit_logs.push({
    id: `AUD-${Date.now()}`,
    admin_id: req.headers['x-admin-id'],
    action: `LAND_STATUS_${status}`,
    target_id: req.params.id,
    timestamp: new Date()
  });

  res.json({ success: true, land });
});

app.listen(PORT, () => {
  console.log(`Land Discovery API running on port ${PORT}`);
});

module.exports = app;
