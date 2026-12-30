// Standalone in-browser mock backend for Axios (`src/api/client.js`).
// Active ONLY when `USE_MOCK_API` is `true` in `src/api/config.js`.
// Mirrors the exact Django REST Framework endpoints and JSON shapes so all
// `src/api/*.js` files, contexts, and pages work without running Django.

const MOCK_DB_KEY = 'quickhire_mock_backend_v1';

function ok(config, data, status = 200) {
  return Promise.resolve({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
    request: {},
  });
}

function fail(config, status, data) {
  const err = new Error(data?.detail || `Mock HTTP ${status}`);
  err.isAxiosError = true;
  err.config = config;
  err.response = { status, data, headers: {}, config };
  return Promise.reject(err);
}

function parseBody(raw) {
  if (!raw) return {};
  if (typeof FormData !== 'undefined' && raw instanceof FormData) {
    const obj = {};
    raw.forEach((value, key) => {
      obj[key] = typeof File !== 'undefined' && value instanceof File ? value.name : value;
    });
    return obj;
  }
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return raw;
}

function buildSeedDb() {
  const now = new Date().toISOString();
  return {
    nextId: 200,
    users: [
      {
        id: 1,
        username: 'client',
        password: '123456',
        first_name: 'Ali',
        last_name: 'Raza',
        email: 'ali.raza@example.com',
        phone_number: '03001234567',
        profile_picture: null,
        average_rating: 4.9,
        created_at: now,
        worker_bio_id: null,
      },
      {
        id: 2,
        username: 'worker',
        password: '123456',
        first_name: 'Fatima',
        last_name: 'Ahmed',
        email: 'fatima.ahmed@example.com',
        phone_number: '03217654321',
        profile_picture: null,
        average_rating: 4.9,
        created_at: now,
        worker_bio_id: 101,
      },
    ],
    workerBios: [
      {
        id: 101,
        user: 2,
        username: 'worker',
        cnic: '42101-1234567-2',
        age: 28,
        years_of_experience: 4,
        expertise_categories: 'caregiving',
        gender: 'F',
        bio: 'Experienced independent caregiver and house help serving families in Karachi.',
        is_verified: true,
        average_rating: 4.9,
      },
    ],
    workerServices: [
      {
        id: 10,
        worker: 101,
        worker_username: 'Fatima Ahmed',
        worker_picture: null,
        worker_years_of_experience: 4,
        worker_average_rating: 4.9,
        worker_is_verified: true,
        category: 'caregiving',
        job_description: 'Full-time nanny, newborn care, and toddler support.',
        city: 'Karachi',
        area: 'DHA Phase 6',
        rate: 2200,
        price_unit: 'day',
        is_available: true,
      },
      {
        id: 11,
        worker: 102,
        worker_username: 'Bilal Electrician',
        worker_picture: null,
        worker_years_of_experience: 6,
        worker_average_rating: 4.7,
        worker_is_verified: true,
        category: 'handyman',
        job_description: 'AC servicing, inverter repair, and residential wiring.',
        city: 'Karachi',
        area: 'Gulshan-e-Iqbal',
        rate: 2500,
        price_unit: 'flat',
        is_available: true,
      },
      {
        id: 12,
        worker: 103,
        worker_username: 'Sadia Home Cook',
        worker_picture: null,
        worker_years_of_experience: 5,
        worker_average_rating: 4.8,
        worker_is_verified: true,
        category: 'cooking',
        job_description: 'Daily Pakistani home cooking and meal prep.',
        city: 'Lahore',
        area: 'Gulberg',
        rate: 2000,
        price_unit: 'day',
        is_available: true,
      },
      {
        id: 13,
        worker: 104,
        worker_username: 'Hina Salon At Home',
        worker_picture: null,
        worker_years_of_experience: 5,
        worker_average_rating: 4.9,
        worker_is_verified: true,
        category: 'beauty',
        job_description: 'Bridal makeup, facials, and salon services at home.',
        city: 'Islamabad',
        area: 'Sector F-7',
        rate: 3800,
        price_unit: 'flat',
        is_available: true,
      },
      {
        id: 14,
        worker: 105,
        worker_username: 'Tariq Driver',
        worker_picture: null,
        worker_years_of_experience: 8,
        worker_average_rating: 4.9,
        worker_is_verified: true,
        category: 'driving',
        job_description: 'Personal driver for in-city and long-route trips.',
        city: 'Lahore',
        area: 'Model Town',
        rate: 2800,
        price_unit: 'day',
        is_available: true,
      },
      {
        id: 15,
        worker: 106,
        worker_username: 'Aslam Garden Care',
        worker_picture: null,
        worker_years_of_experience: 6,
        worker_average_rating: 4.6,
        worker_is_verified: true,
        category: 'gardening',
        job_description: 'Lawn mowing, landscaping, and seasonal planting.',
        city: 'Quetta',
        area: 'Cantt',
        rate: 2200,
        price_unit: 'flat',
        is_available: true,
      },
    ],
    jobs: [],
    deals: [],
  };
}

function loadDb() {
  try {
    const saved = JSON.parse(localStorage.getItem(MOCK_DB_KEY));
    if (saved && Array.isArray(saved.users) && Array.isArray(saved.workerServices)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  const seed = buildSeedDb();
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  try {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function authUserFromHeader(config, db) {
  const header = config.headers?.Authorization || config.headers?.authorization || '';
  const token = String(header).replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const match = /^mock-access-(\d+)$/.exec(token);
  if (match) {
    return db.users.find((u) => u.id === Number(match[1])) || db.users[0] || null;
  }
  return db.users[0] || null;
}

function normalizePath(url = '') {
  const withoutOrigin = String(url).replace(/^https?:\/\/[^/]+/, '').replace(/^\/backend/, '');
  const [path] = withoutOrigin.split('?');
  return path.startsWith('/') ? path : `/${path}`;
}

export async function mockAdapter(config) {
  const method = String(config.method || 'get').toUpperCase();
  const path = normalizePath(config.url);
  const body = parseBody(config.data);
  const params = config.params || {};
  const db = loadDb();
  const currentUser = authUserFromHeader(config, db);

  // ===== 1. AUTH =====
  if (path === '/Client/registration/' && method === 'POST') {
    const username = String(body.username || '').trim();
    if (!username) return fail(config, 400, { username: ['Username is required.'] });
    if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      return fail(config, 400, { username: ['This username is already taken.'] });
    }
    const id = db.nextId++;
    const user = {
      id,
      username,
      password: String(body.password || '123456'),
      first_name: String(body.first_name || '').trim(),
      last_name: String(body.last_name || '').trim(),
      email: String(body.email || '').trim(),
      phone_number: String(body.phone_number || '').trim(),
      profile_picture: null,
      average_rating: 0,
      created_at: new Date().toISOString(),
      worker_bio_id: null,
    };
    db.users.push(user);
    saveDb(db);
    return ok(config, user, 201);
  }

  if (path === '/Client/login/' && method === 'POST') {
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const found = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (!found || (found.password && found.password !== password)) {
      return fail(config, 401, {
        detail: 'Invalid credentials. Demo accounts: client / 123456 or worker / 123456 (or register a new account).',
      });
    }
    return ok(config, {
      access: `mock-access-${found.id}`,
      refresh: `mock-refresh-${found.id}`,
      client_profile_id: found.id,
      worker_bio_id: found.worker_bio_id ?? null,
      is_worker: found.worker_bio_id != null,
    });
  }

  if (path === '/Client/token/refresh/' && method === 'POST') {
    const match = /^mock-refresh-(\d+)$/.exec(String(body.refresh || ''));
    const uid = match ? match[1] : '1';
    return ok(config, { access: `mock-access-${uid}`, refresh: `mock-refresh-${uid}` });
  }

  if (path === '/Client/logout/' && method === 'POST') {
    return ok(config, null, 205);
  }

  // ===== 2. PROFILE (/Client/me/) =====
  if (path === '/Client/me/') {
    if (!currentUser) return fail(config, 401, { detail: 'Authentication required.' });
    if (method === 'GET') return ok(config, currentUser);
    if (method === 'PATCH' || method === 'PUT') {
      Object.assign(currentUser, {
        ...(body.first_name !== undefined ? { first_name: body.first_name } : {}),
        ...(body.last_name !== undefined ? { last_name: body.last_name } : {}),
        ...(body.email !== undefined ? { email: body.email } : {}),
        ...(body.phone_number !== undefined ? { phone_number: body.phone_number } : {}),
      });
      saveDb(db);
      return ok(config, currentUser);
    }
  }

  // ===== 3. PUBLIC WORKER LISTING (/worker/browseworkers/) =====
  if (path === '/worker/browseworkers/' && method === 'GET') {
    let list = [...db.workerServices];
    if (params.category) list = list.filter((s) => s.category === params.category);
    if (params.city) list = list.filter((s) => s.city.toLowerCase() === String(params.city).toLowerCase());
    if (params.is_available !== undefined) {
      list = list.filter((s) => String(s.is_available) === String(params.is_available));
    }
    return ok(config, list);
  }

  // ===== 4. WORKER BIO (/worker/workerBio/) =====
  if (path === '/worker/workerBio/' && method === 'GET') {
    return ok(config, db.workerBios);
  }

  if (path === '/worker/workerBio/' && method === 'POST') {
    if (!currentUser) return fail(config, 401, { detail: 'Authentication required.' });
    const id = db.nextId++;
    const bio = {
      id,
      user: currentUser.id,
      username: currentUser.username,
      ...body,
      is_verified: false,
      average_rating: 5.0,
    };
    db.workerBios.push(bio);
    currentUser.worker_bio_id = id;
    saveDb(db);
    return ok(config, bio, 201);
  }

  const bioMatch = /^\/worker\/workerBio\/(\d+)\/$/.exec(path);
  if (bioMatch) {
    const id = Number(bioMatch[1]);
    const bio = db.workerBios.find((b) => b.id === id);
    if (!bio) return fail(config, 404, { detail: 'Worker bio not found.' });
    if (method === 'GET') return ok(config, bio);
    if (method === 'PATCH' || method === 'PUT') {
      Object.assign(bio, body);
      saveDb(db);
      return ok(config, bio);
    }
    if (method === 'DELETE') {
      db.workerBios = db.workerBios.filter((b) => b.id !== id);
      saveDb(db);
      return ok(config, null, 204);
    }
  }

  // ===== 5. WORKER SERVICES (/worker/workerService/) =====
  if (path === '/worker/workerService/' && method === 'GET') {
    return ok(config, db.workerServices);
  }

  if (path === '/worker/workerService/' && method === 'POST') {
    if (!currentUser) return fail(config, 401, { detail: 'Authentication required.' });
    const id = db.nextId++;
    const bio = db.workerBios.find((b) => b.id === currentUser.worker_bio_id);
    const service = {
      id,
      worker: currentUser.worker_bio_id || currentUser.id,
      worker_username: `${currentUser.first_name} ${currentUser.last_name}`.trim() || currentUser.username,
      worker_picture: currentUser.profile_picture,
      worker_years_of_experience: bio?.years_of_experience || 1,
      worker_average_rating: bio?.average_rating || 5.0,
      worker_is_verified: Boolean(bio?.is_verified),
      category: body.category || 'cleaning',
      job_description: body.job_description || '',
      city: body.city || 'Karachi',
      area: body.area || '',
      rate: Number(body.rate) || 2000,
      price_unit: body.price_unit || 'day',
      is_available: body.is_available ?? true,
    };
    db.workerServices.unshift(service);
    saveDb(db);
    return ok(config, service, 201);
  }

  const svcMatch = /^\/worker\/workerService\/(\d+)\/$/.exec(path);
  if (svcMatch) {
    const id = Number(svcMatch[1]);
    const svc = db.workerServices.find((s) => s.id === id);
    if (!svc) return fail(config, 404, { detail: 'Service not found.' });
    if (method === 'GET') return ok(config, svc);
    if (method === 'PATCH' || method === 'PUT') {
      Object.assign(svc, body);
      saveDb(db);
      return ok(config, svc);
    }
    if (method === 'DELETE') {
      db.workerServices = db.workerServices.filter((s) => s.id !== id);
      saveDb(db);
      return ok(config, null, 204);
    }
  }

  // ===== 6. CLIENT JOBS (/Client/jobs/) =====
  if (path === '/Client/jobs/' && method === 'GET') {
    return ok(config, db.jobs);
  }

  if (path === '/Client/jobs/' && method === 'POST') {
    if (!currentUser) return fail(config, 401, { detail: 'Authentication required.' });
    const now = new Date().toISOString();
    const job = {
      id: db.nextId++,
      client: currentUser.id,
      client_username: `${currentUser.first_name} ${currentUser.last_name}`.trim() || currentUser.username,
      client_picture: currentUser.profile_picture,
      client_rating: currentUser.average_rating || 0,
      title: body.title || 'Service Request',
      job_description: body.job_description || '',
      city: body.city || 'Karachi',
      area: body.area || '',
      category: body.category || 'cleaning',
      duration_unit: body.duration_unit || 'day',
      duration: body.duration || '1 day',
      start_date: body.start_date || now.slice(0, 10),
      status: body.status || 'open',
      created_at: now,
      updated_at: now,
    };
    db.jobs.unshift(job);
    saveDb(db);
    return ok(config, job, 201);
  }

  const jobMatch = /^\/Client\/jobs\/(\d+)\/$/.exec(path);
  if (jobMatch) {
    const id = Number(jobMatch[1]);
    const job = db.jobs.find((j) => j.id === id);
    if (!job) return fail(config, 404, { detail: 'Job not found.' });
    if (method === 'GET') return ok(config, job);
    if (method === 'PATCH' || method === 'PUT') {
      Object.assign(job, body, { updated_at: new Date().toISOString() });
      saveDb(db);
      return ok(config, job);
    }
    if (method === 'DELETE') {
      db.jobs = db.jobs.filter((j) => j.id !== id);
      saveDb(db);
      return ok(config, null, 204);
    }
  }

  // ===== 7. DEALS & OFFERS (/hiring/deals/) =====
  if (path === '/hiring/deals/' && method === 'GET') {
    return ok(config, db.deals);
  }

  if (path === '/hiring/deals/' && method === 'POST') {
    if (!currentUser) return fail(config, 401, { detail: 'Authentication required.' });
    const now = new Date().toISOString();
    const isJobApplication = body.job_post != null;
    const job = isJobApplication ? db.jobs.find((j) => j.id === Number(body.job_post)) : null;
    const svc = !isJobApplication
      ? db.workerServices.find((s) => s.id === Number(body.worker_service))
      : null;

    const dealId = db.nextId++;
    const offer = {
      id: db.nextId++,
      deal: dealId,
      sender: isJobApplication ? 'worker' : 'client',
      price: String(body.price || 2000),
      price_unit: body.price_unit || 'day',
      message: body.message || '',
      status: 'pending',
      created_at: now,
    };
    const deal = {
      id: dealId,
      client: isJobApplication ? job?.client ?? 1 : currentUser.id,
      client_username: isJobApplication ? job?.client_username || 'Client' : currentUser.username,
      worker: isJobApplication ? currentUser.worker_bio_id || currentUser.id : svc?.worker ?? 101,
      worker_username: isJobApplication ? currentUser.username : svc?.worker_username || 'Worker',
      job_post: isJobApplication ? Number(body.job_post) : null,
      job_title: job?.title || null,
      worker_service: !isJobApplication ? Number(body.worker_service) : null,
      service_category: svc?.category || job?.category || 'cleaning',
      initiated_by: isJobApplication ? 'worker' : 'client',
      status: 'negotiating',
      agreed_price: null,
      price_unit: body.price_unit || 'day',
      agreed_at: null,
      completed_at: null,
      offers: [offer],
      created_at: now,
      updated_at: now,
    };
    db.deals.unshift(deal);
    saveDb(db);
    return ok(config, deal, 201);
  }

  const dealActionMatch = /^\/hiring\/deals\/(\d+)\/(?:(offers|accept|decline|cancel|complete)\/)?$/.exec(path);
  if (dealActionMatch) {
    const dealId = Number(dealActionMatch[1]);
    const action = dealActionMatch[2] || '';
    const deal = db.deals.find((d) => d.id === dealId);
    if (!deal) return fail(config, 404, { detail: 'Deal not found.' });

    if (!action && method === 'GET') return ok(config, deal);

    const now = new Date().toISOString();
    if (action === 'offers' && method === 'POST') {
      deal.offers.forEach((o) => {
        if (o.status === 'pending') o.status = 'superseded';
      });
      const sender = currentUser && deal.client === currentUser.id ? 'client' : 'worker';
      const newOffer = {
        id: db.nextId++,
        deal: dealId,
        sender,
        price: String(body.price || deal.offers[0]?.price || 2000),
        price_unit: body.price_unit || deal.price_unit || 'day',
        message: body.message || '',
        status: 'pending',
        created_at: now,
      };
      deal.offers.push(newOffer);
      deal.updated_at = now;
      saveDb(db);
      return ok(config, newOffer, 201);
    }

    if (action === 'accept' && method === 'POST') {
      const pending = [...deal.offers].reverse().find((o) => o.status === 'pending');
      if (pending) pending.status = 'accepted';
      deal.status = 'agreed';
      deal.agreed_price = pending?.price || deal.offers[0]?.price || '2000';
      deal.price_unit = pending?.price_unit || deal.price_unit;
      deal.agreed_at = now;
      deal.updated_at = now;
      saveDb(db);
      return ok(config, deal);
    }

    if (action === 'decline' && method === 'POST') {
      deal.status = 'declined';
      deal.updated_at = now;
      saveDb(db);
      return ok(config, deal);
    }

    if (action === 'cancel' && method === 'POST') {
      deal.status = 'cancelled';
      deal.updated_at = now;
      saveDb(db);
      return ok(config, deal);
    }

    if (action === 'complete' && method === 'POST') {
      deal.status = 'completed';
      deal.completed_at = now;
      deal.updated_at = now;
      saveDb(db);
      return ok(config, deal);
    }
  }

  return fail(config, 404, { detail: `Mock route not implemented: ${method} ${path}` });
}
