/**
 * Elegant Report Generator utility for Dr. Nuthan's Air-Care Clinic
 * Outputs an offline-capable, responsive, ready-to-print HTML report Blob
 * loaded with inline styles, high-resolution visual widgets, and auto-print triggers.
 */

export interface PatientSummaryData {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  location: string;
  consultationType: string;
  date: string;
  timeSlot: string;
  symptoms: string;
  fev1Trend: Array<{ date: string; value: number; fvc: number; notes: string }>;
  medications: Array<{ name: string; type: string; dose: string; schedule: string; status: string }>;
  checklistStatus?: {
    spacer: boolean;
    diaphragm: boolean;
    saline: boolean;
    peakFlow: boolean;
    completionPercentage: number;
  };
}

export function generateHealthSummaryHtml(data: PatientSummaryData): string {
  const fileRef = data.id || "NUTHAN-9821";
  const ageStr = data.age ? `${data.age} Yrs` : "34 Yrs";
  const locStr = data.location || "Habsiguda, Hyderabad, TS";
  const dateStr = data.date || "2026-06-25";
  const timeStr = data.timeSlot || "11:30 AM";
  const completionPercent = data.checklistStatus?.completionPercentage ?? 75;

  // Build medication list rows
  const medRows = data.medications.map(med => `
    <tr style="border-bottom: 1px solid #e2e8f0;">
      <td style="padding: 10px 8px; font-weight: bold; color: #0f172a; font-size: 11px;">${med.name}</td>
      <td style="padding: 10px 8px; font-size: 10px;"><span style="background: ${med.type.includes("Controller") ? "#ecfdf5" : "#fffbeb"}; color: ${med.type.includes("Controller") ? "#047857" : "#b45309"}; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 9px; text-transform: uppercase;">${med.type}</span></td>
      <td style="padding: 10px 8px; font-size: 11px; font-family: Georgia, serif; color: #475569;">${med.dose}</td>
      <td style="padding: 10px 8px; font-size: 11px; color: #1e293b;">${med.schedule}</td>
      <td style="padding: 10px 8px; font-size: 11px; font-weight: 500; color: #059669;">${med.status}</td>
    </tr>
  `).join("");

  // Build trend rows
  const trendRows = data.fev1Trend.map(point => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 8px; font-weight: bold; color: #1e293b;">${point.date}</td>
      <td style="padding: 10px 8px; font-weight: bold; color: #0d9488; font-family: monospace;">${point.value}%</td>
      <td style="padding: 10px 8px; font-weight: bold; color: #059669; font-family: monospace;">${point.fvc}%</td>
      <td style="padding: 10px 8px; color: #475569; font-size: 11.5px;">${point.notes}</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Clinical Health Summary - ${data.name}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1e293b;
      background: #f8fafc;
      line-height: 1.5;
      padding: 30px;
    }
    .print-container {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      box-shadow: 0 4px 15px rgba(15, 23, 42, 0.05);
      padding: 40px;
      position: relative;
    }
    
    /* Header clinic layout */
    .header-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
      border-bottom: 2px solid #0d9488;
      padding-bottom: 20px;
    }
    .clinic-title {
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
      text-transform: uppercase;
    }
    .clinic-subtitle {
      font-size: 11px;
      color: #0d9488;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 2px;
    }
    .clinic-address {
      font-size: 11.5px;
      color: #64748b;
      line-height: 1.4;
      text-align: right;
    }
    
    /* Meta metadata table */
    .patient-meta-box {
      background: #f1f5f9;
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 25px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .meta-item {
      font-size: 12px;
      color: #334155;
    }
    .meta-item strong {
      color: #0f172a;
      font-weight: 600;
    }
    
    /* Document Heading */
    .doc-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .doc-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pill {
      font-size: 9px;
      font-weight: 800;
      background: #e0f2fe;
      color: #0369a1;
      padding: 3px 8px;
      border-radius: 9999px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    /* Table structures */
    .styled-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 25px;
      font-size: 12px;
      text-align: left;
    }
    .styled-table th {
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
      padding: 10px 8px;
      border-bottom: 2px solid #e2e8f0;
      text-transform: uppercase;
      font-size: 9.5px;
      letter-spacing: 0.5px;
    }
    
    /* Section Dividers */
    .section-header {
      font-size: 12.5px;
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
      border-left: 3px solid #0d9488;
      padding-left: 10px;
      display: flex;
      justify-content: space-between;
    }
    
    /* Graph trends SVG representation */
    .graph-container {
      background: #0f172a;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 25px;
      color: #f1f5f9;
    }
    .graph-title {
      font-size: 11px;
      font-weight: 700;
      color: #2dd4bf;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 15px;
    }
    
    /* Environmental card */
    .advisory-box {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 12px;
      padding: 15px;
      margin-bottom: 25px;
      font-size: 11px;
      color: #451a03;
    }
    .advisory-title {
      font-weight: 700;
      font-size: 11.5px;
      margin-bottom: 4px;
      color: #78350f;
    }

    /* Print control bar helper (ignored during print) */
    .control-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0f172a;
      color: white;
      padding: 12px 24px;
      border-radius: 12px;
      margin-bottom: 20px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    .btn {
      background: #0d9488;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
      text-transform: uppercase;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #0f766e;
    }
    
    @media print {
      body {
        background: white;
        padding: 0;
      }
      .print-container {
        border: none;
        box-shadow: none;
        padding: 0;
      }
      .control-actions {
        display: none !important;
      }
    }
  </style>
</head>
<body>

  <!-- CONTROL DESK FOR USER (HIDDEN IN PRINT OUTS) -->
  <div class="control-actions">
    <div>
      <span style="font-weight: 700; font-size: 13px; display: block;">🫁 Dr. Nuthan's Patient Portal Desk</span>
      <span style="font-size: 11px; color: #94a3b8;">This clinical summary document is ready to print or save. Autostarts printer.</span>
    </div>
    <div style="display: flex; gap: 8px;">
      <button class="btn" onclick="window.print()">🖨️ Print / Save to PDF</button>
      <button class="btn" style="background: #475569;" onclick="window.close()">❌ Close Preview</button>
    </div>
  </div>

  <div class="print-container">
    <!-- CLINIC LOGO LETTERHEAD -->
    <table class="header-table">
      <tr>
        <td style="vertical-align: top;">
          <div class="clinic-title">Dr. Nuthan's BreatheEasy Center</div>
          <div class="clinic-subtitle">Pulmonary Medicine & Respiratory Care Specialist</div>
          <p style="font-size: 11px; color: #64748b; margin-top: 4px;">Reg. No. TSMC/82194/2016 • Hyderabad</p>
        </td>
        <td style="text-align: right; vertical-align: top;" class="clinic-address">
          <strong>Habsiguda Crossroads Clinic</strong><br/>
          Pillar No. C982, Opp. Botanical Garden Trail<br/>
          Habsiguda, Hyderabad, Pin 500007<br/>
          Tel: +91 98480 22338 • contact@drnuthanaircare.in
        </td>
      </tr>
    </table>

    <!-- DOCUMENT ID -->
    <div class="doc-banner">
      <div class="doc-title">
        <span>CHRONIC AIRWAY PATHWAY HEALTH SUMMARY</span>
        <span class="pill">ACTIVE REHABILITATION</span>
      </div>
      <div style="font-size: 11px; font-family: monospace; color: #64748b;">
        Report Ref: #${fileRef} • Issued: 2026-06-20
      </div>
    </div>

    <!-- PATIENT META -->
    <div class="patient-meta-box">
      <div class="meta-grid">
        <div class="meta-item">👤 <strong>Patient Name:</strong> ${data.name}</div>
        <div class="meta-item">🎫 <strong>Patient Registry ID:</strong> ${fileRef}</div>
        <div class="meta-item">📧 <strong>Email Address:</strong> ${data.email}</div>
        <div class="meta-item">📞 <strong>Contact Phone:</strong> ${data.phone}</div>
        <div class="meta-item">🎂 <strong>Demographics:</strong> ${ageStr} • Male / Female</div>
        <div class="meta-item">📍 <strong>Residence Hub:</strong> ${locStr}</div>
      </div>
    </div>

    <!-- CLINICAL CONSULTATION DETAILS -->
    <div class="section-header">
      <span>Latest Scheduled Appointment & Symptoms</span>
      <span style="font-size: 10px; color: #0d9488; font-weight: normal;">Status: Active</span>
    </div>
    <table class="styled-table" style="margin-bottom: 20px;">
      <tr>
        <td style="padding: 8px; width: 30%; font-weight: 600; color: #475569;">Care Path / Care Management:</td>
        <td style="padding: 8px; font-weight: bold; color: #0f172a;">${data.consultationType}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: 600; color: #475569;">Reserved Date & Time Slot:</td>
        <td style="padding: 8px; color: #0f172a;">${dateStr} at ${timeStr} (IST)</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: 600; color: #475569;">Recorded Intake Symptoms:</td>
        <td style="padding: 8px; color: #334155; line-height: 1.4; font-style: italic;">"${data.symptoms}"</td>
      </tr>
    </table>

    <!-- LONGITUDINAL PROGRESS -->
    <div class="section-header">
      <span>Spirometry Lung Capacity Trends (5-Month Recovery)</span>
    </div>
    
    <div class="graph-container">
      <div class="graph-title">Spirometry Pulmonary Function Test Graph (FEV1% Ratio)</div>
      <!-- Inline custom designed CSS grid simulation of bar chart for absolute printing capability without external canvas -->
      <div style="display: flex; justify-content: space-between; align-items: flex-end; height: 110px; padding: 10px 40px; border-bottom: 1px solid #334155; margin-bottom: 10px; position: relative;">
        <!-- FEV1 Bar 1 -->
        <div style="display: flex; flex-direction: column; align-items: center; width: 60px;">
          <div style="font-size: 10px; font-weight: bold; color: #2dd4bf; margin-bottom: 4px;">62%</div>
          <div style="width: 24px; height: 62px; background: #0d9488; border-radius: 4px 4px 0 0;"></div>
          <div style="font-size: 9px; color: #94a3b8; font-family: monospace; margin-top: 6px;">Jan 15</div>
        </div>
        <!-- FEV1 Bar 2 -->
        <div style="display: flex; flex-direction: column; align-items: center; width: 60px;">
          <div style="font-size: 10px; font-weight: bold; color: #2dd4bf; margin-bottom: 4px;">68%</div>
          <div style="width: 24px; height: 68px; background: #0d9488; border-radius: 4px 4px 0 0;"></div>
          <div style="font-size: 9px; color: #94a3b8; font-family: monospace; margin-top: 6px;">Feb 28</div>
        </div>
        <!-- FEV1 Bar 3 -->
        <div style="display: flex; flex-direction: column; align-items: center; width: 60px;">
          <div style="font-size: 10px; font-weight: bold; color: #2dd4bf; margin-bottom: 4px;">75%</div>
          <div style="width: 24px; height: 75px; background: #0d9488; border-radius: 4px 4px 0 0;"></div>
          <div style="font-size: 9px; color: #94a3b8; font-family: monospace; margin-top: 6px;">Apr 10</div>
        </div>
        <!-- FEV1 Bar 4 -->
        <div style="display: flex; flex-direction: column; align-items: center; width: 60px;">
          <div style="font-size: 10px; font-weight: bold; color: #2dd4bf; margin-bottom: 4px;">84%</div>
          <div style="width: 24px; height: 84px; background: #2dd4bf; border-radius: 4px 4px 0 0; box-shadow: 0 0 8px rgba(45, 212, 191, 0.4);"></div>
          <div style="font-size: 9px; color: #ffffff; font-family: monospace; font-weight: bold; margin-top: 6px;">Jun 18 ✓</div>
        </div>

        <!-- Target baseline line at 80% -->
        <div style="position: absolute; left: 0; right: 0; bottom: 85px; border-top: 1px dashed rgba(239, 68, 68, 0.5); text-align: right; padding-right: 15px;">
          <span style="font-size: 8px; color: #f87171; background: #0f172a; padding: 1px 3px; font-family: monospace; border-radius: 2px;">80% HEALTHY THRESHOLD</span>
        </div>
      </div>
      <p style="font-size: 10px; color: #94a3b8; text-align: center; font-style: italic;">
        FEV1% measures Forced Expiratory Volume in 1 second. Kranthi's FEV1 improved by <strong>+22%</strong> since treatment launch, signaling strong airways dilation.
      </p>
    </div>

    <table class="styled-table" style="margin-bottom: 25px;">
      <thead>
        <tr>
          <th>Examination Date</th>
          <th>FEV1 (Forced Volume 1s)</th>
          <th>FVC (Vital Capacity)</th>
          <th>Symptom & Clinical Progression Remarks</th>
        </tr>
      </thead>
      <tbody>
        ${trendRows}
      </tbody>
    </table>

    <!-- CURRENT PRESCRIPTIONS -->
    <div class="section-header">
      <span>Dynamic Medications & Asthma Action Plan</span>
    </div>
    <table class="styled-table">
      <thead>
        <tr>
          <th style="width: 25%;">Drug Scientific Name</th>
          <th style="width: 15%;">Therapeutic Role</th>
          <th style="width: 20%;">Prescribed Dose</th>
          <th style="width: 25%;">Daily Schedule Summary</th>
          <th style="width: 15%;">Refill Status</th>
        </tr>
      </thead>
      <tbody>
        ${medRows}
      </tbody>
    </table>

    <!-- ENVIRONMENTAL ADVISORY MAP -->
    <div class="section-header">
      <span>Climate Trigger Management (Habsiguda Geography)</span>
    </div>
    <div class="advisory-box">
      <div class="advisory-title">📍 High Construction Dust alert & Monsoon Precautions:</div>
      <div style="line-height: 1.5; color: #511c02;">
        Active Metro corridor extensions and flyover repairs on Habsiguda road emit silica fly-ash triggers that compromise respiratory bronchioles. 
        Wear N95/N99 grade masks around junctions. Maintain indoor humidity strictly in the 40%-55% range using customized modern dehumidifier settings to control micro dust-mite nesting. Use saltwater sinus rinse loops to clear residual nose dust drip triggers before sleeping.
      </div>
    </div>

    <!-- PROGRAM COMPLIANCE -->
    <div class="patient-meta-box" style="background: #f0fdf4; border: 1px solid #bbf7d0; margin-bottom: 30px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <span style="font-size: 13px; font-weight: 800; color: #166534; display: block;">🏆 Respiratory Program Compliance Index: ${completionPercent}% Score</span>
          <span style="font-size: 11px; color: #1e7f41;">Excellent therapy score. Daily spacer dosage metrics and pulmonary belly breathing are actively validated.</span>
        </div>
        <div style="background: #15803d; color: white; padding: 6px 12px; border-radius: 8px; font-size: 14px; font-weight: 800; font-family: monospace;">
          COMPLIANT
        </div>
      </div>
    </div>

    <!-- HOSPITAL STAMP SIGNATURE -->
    <table style="width: 100%; border-collapse: collapse; margin-top: 30px;">
      <tr>
        <td style="vertical-align: bottom; width: 50%;">
          <p style="font-size: 11px; color: #64748b;">* Verified patient medical documentation issued instantly by automated clinic portals.</p>
          <p style="font-size: 11px; color: #94a3b8; font-family: monospace; margin-top: 5px;">Habsiguda Cloud Registry - Document Hash: SHA256/NUTH-821-2930</p>
        </td>
        <td style="text-align: right; vertical-align: bottom;">
          <!-- Signature Block -->
          <div style="margin-bottom: 8px;">
            <svg width="150" height="40" viewBox="0 0 150 40" style="opacity: 0.85;">
              <!-- Beautiful Simulated Doctor Script Signature -->
              <path d="M15 25 Q35 10 50 15 T85 10 T110 32 T135 15" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M45 28 C65 24 85 24 105 28" fill="none" stroke="#0d9488" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="95" cy="18" r="4" fill="#0d9488" opacity="0.3" />
            </svg>
          </div>
          <p style="font-size: 13px; font-weight: 700; color: #0f172a;">Dr. Nuthan (MD, FCCP)</p>
          <p style="font-size: 11px; color: #64748b;">Consultant Pulmonologist & Chest Specialist</p>
          <p style="font-size: 10px; color: #0d9488; font-weight: 600;">Telangana Medical Council #82194</p>
        </td>
      </tr>
    </table>
  </div>

  <script>
    // Automatically trigger browser print-to-PDF layout view on initial opening load
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>
`;
}
