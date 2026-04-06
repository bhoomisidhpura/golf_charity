/* ─── Shared wrapper ──────────────────────────────────────────────────────── */
function wrap(body: string) {
    return `<!DOCTYPE html>
  <html lang="en">
  <head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <style>
    body { margin:0; padding:0; background:#0c0c0c; font-family:'DM Sans',Arial,sans-serif; color:#f0ede6; }
    .wrap { max-width:560px; margin:0 auto; padding:40px 24px; }
    .logo { font-size:13px; font-weight:700; letter-spacing:.18em; color:#5cffa0; margin-bottom:32px; }
    .card { background:#161616; border:1px solid rgba(255,255,255,.08); border-radius:14px; padding:32px; }
    h1 { font-size:24px; font-weight:700; margin:0 0 10px; color:#f0ede6; }
    p  { font-size:15px; line-height:1.7; color:rgba(240,237,230,.65); margin:0 0 16px; }
    .amount { font-size:36px; font-weight:700; color:#5cffa0; margin:16px 0; }
    .pill { display:inline-block; font-size:11px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; padding:4px 12px; border-radius:100px; margin-bottom:20px; }
    .pill-green { background:rgba(92,255,160,.1); color:#5cffa0; border:1px solid rgba(92,255,160,.2); }
    .pill-amber { background:rgba(239,159,39,.1); color:#EF9F27; border:1px solid rgba(239,159,39,.2); }
    .divider { border:none; border-top:1px solid rgba(255,255,255,.07); margin:24px 0; }
    .btn { display:inline-block; background:#5cffa0; color:#0c0c0c; font-size:14px; font-weight:700; padding:12px 24px; border-radius:9px; text-decoration:none; margin-top:8px; }
    .footer { margin-top:28px; font-size:12px; color:rgba(240,237,230,.25); text-align:center; }
    .row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid rgba(255,255,255,.05); font-size:14px; }
    .row:last-child { border-bottom:none; }
    .row-label { color:rgba(240,237,230,.45); }
    .row-val   { font-weight:600; color:#f0ede6; }
  </style>
  </head>
  <body>
  <div class="wrap">
    <div class="logo">⬡ FAIRWAY</div>
    <div class="card">${body}</div>
    <div class="footer">You're receiving this because you're a Fairway member.<br/>© Fairway Golf Charity</div>
  </div>
  </body>
  </html>`
  }
  
  /* ─── 1. Welcome email after signup ──────────────────────────────────────── */
  export function welcomeEmail({ name }: { name: string }) {
    return wrap(`
      <div class="pill pill-green">Welcome to Fairway</div>
      <h1>Great to have you, ${name}! ⛳</h1>
      <p>Your account is ready. Here's how to get started:</p>
      <div class="row"><span class="row-label">1. Activate subscription</span><span class="row-val">Choose monthly or annual</span></div>
      <div class="row"><span class="row-label">2. Pick your charity</span><span class="row-val">From our partner list</span></div>
      <div class="row"><span class="row-label">3. Log 5 scores</span><span class="row-val">Stableford points</span></div>
      <div class="row"><span class="row-label">4. Enter the draw</span><span class="row-val">Automatic once eligible</span></div>
      <hr class="divider" />
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard" class="btn">Go to your dashboard →</a>
    `)
  }
  
  /* ─── 2. Subscription activated ─────────────────────────────────────────── */
  export function subscriptionActiveEmail({
    name,
    plan,
    renewDate,
    amount,
  }: {
    name:      string
    plan:      string
    renewDate: string
    amount:    string
  }) {
    return wrap(`
      <div class="pill pill-green">Subscription active</div>
      <h1>You're all set, ${name}!</h1>
      <p>Your <strong>${plan}</strong> Fairway membership is now active.</p>
      <div class="row"><span class="row-label">Plan</span><span class="row-val">${plan}</span></div>
      <div class="row"><span class="row-label">Amount</span><span class="row-val">${amount}</span></div>
      <div class="row"><span class="row-label">Renews</span><span class="row-val">${renewDate}</span></div>
      <hr class="divider" />
      <p>Log 5 Stableford scores and you'll be automatically entered into the next monthly draw.</p>
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/scores" class="btn">Add your first score →</a>
    `)
  }
  
  /* ─── 3. You're entered in the draw ─────────────────────────────────────── */
  export function drawEnteredEmail({
    name,
    drawTitle,
    drawDate,
    poolTotal,
  }: {
    name:      string
    drawTitle: string
    drawDate:  string
    poolTotal: string
  }) {
    return wrap(`
      <div class="pill pill-green">Draw entry confirmed</div>
      <h1>You're in the draw, ${name}! 🎯</h1>
      <p>You've logged 5 scores and are entered into the upcoming draw.</p>
      <div class="row"><span class="row-label">Draw</span><span class="row-val">${drawTitle}</span></div>
      <div class="row"><span class="row-label">Date</span><span class="row-val">${drawDate}</span></div>
      <div class="row"><span class="row-label">Total prize pool</span><span class="row-val">${poolTotal}</span></div>
      <hr class="divider" />
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/draws" class="btn">View draw details →</a>
    `)
  }
  
  /* ─── 4. You won! ────────────────────────────────────────────────────────── */
  export function winnerEmail({
    name,
    matchType,
    prizeAmount,
    drawTitle,
  }: {
    name:        string
    matchType:   string
    prizeAmount: string
    drawTitle:   string
  }) {
    return wrap(`
      <div class="pill pill-green">🏆 You won!</div>
      <h1>Congratulations, ${name}!</h1>
      <p>You matched the draw and won a prize in <strong>${drawTitle}</strong>.</p>
      <div class="amount">${prizeAmount}</div>
      <div class="row"><span class="row-label">Match type</span><span class="row-val">${matchType.replace('_', ' ')}</span></div>
      <div class="row"><span class="row-label">Status</span><span class="row-val">Pending verification</span></div>
      <hr class="divider" />
      <p>We'll verify your win and process your payment within 3–5 business days.</p>
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/winnings" class="btn">View your winnings →</a>
    `)
  }
  
  /* ─── 5. Draw results (no win) ───────────────────────────────────────────── */
  export function drawResultEmail({
    name,
    drawTitle,
    nextDrawDate,
  }: {
    name:         string
    drawTitle:    string
    nextDrawDate: string
  }) {
    return wrap(`
      <div class="pill pill-amber">Draw results</div>
      <h1>Draw results for ${drawTitle}</h1>
      <p>Hi ${name}, the draw has been completed. Unfortunately you didn't match this time — but keep playing!</p>
      <div class="row"><span class="row-label">Next draw</span><span class="row-val">${nextDrawDate}</span></div>
      <hr class="divider" />
      <p>Keep logging scores to stay entered in every draw.</p>
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/scores" class="btn">Log a score →</a>
    `)
  }
  
  /* ─── 6. Prize payment confirmed ─────────────────────────────────────────── */
  export function prizePaidEmail({
    name,
    prizeAmount,
  }: {
    name:        string
    prizeAmount: string
  }) {
    return wrap(`
      <div class="pill pill-green">Prize paid</div>
      <h1>Your prize is on its way, ${name}!</h1>
      <p>Your winnings of <strong>${prizeAmount}</strong> have been approved and payment has been initiated.</p>
      <p>You should receive the funds within 2–3 business days depending on your bank.</p>
      <hr class="divider" />
      <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/winnings" class="btn">View winnings →</a>
    `)
  }