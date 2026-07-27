import { Paper, PicoCriteria, ScreeningStatus } from "../types";

export function generateExpandedPaperCatalog(
  pico: PicoCriteria,
  targetCount: number = 725,
  existingPapers: Paper[] = []
): Paper[] {
  const pop = (pico?.population || "").trim() || "Type 2 Diabetes & Cardiovascular Disease";
  const int = (pico?.intervention || "").trim() || "SGLT2 inhibitors (Empagliflozin / Dapagliflozin)";
  const comp = (pico?.comparison || "").trim() || "Standard Care / Placebo";
  const out = (pico?.outcome || "").trim() || "Cardiovascular Death or Heart Failure Hospitalization";

  const journals = [
    "The New England Journal of Medicine",
    "The Lancet",
    "JAMA",
    "Circulation",
    "European Heart Journal",
    "Diabetes Care",
    "The BMJ",
    "Journal of the American College of Cardiology",
    "Annals of Internal Medicine",
    "Lancet Diabetes & Endocrinology",
    "American Journal of Kidney Diseases",
    "Chest",
    "Diabetes, Obesity and Metabolism",
    "JAMA Internal Medicine",
    "Nature Medicine",
  ];

  const authorsList = [
    "S. D. Anker, S. J. Butler, G. Filippatos, et al.",
    "J. J. V. McMurray, S. D. Solomon, S. E. Inzucchi, et al.",
    "B. Neal, V. Perkovic, H. P. Mahaffey, et al.",
    "C. P. Cannon, B. Pratley, S. Dagogo-Jack, et al.",
    "B. Zinman, C. Wanner, J. M. Lachin, et al.",
    "M. Packer, S. D. Anker, J. Butler, et al.",
    "P. S. Jhund, N. Sattar, H. J. L. Heerspink, et al.",
    "M. S. Sabatine, S. A. Murphy, J. F. Arai, et al.",
    "D. L. Bhatt, M. S. Szarek, P. Steg, et al.",
    "A. M. Shah, S. A. Claggett, E. F. Lewis, et al.",
    "R. D. Lopes, H. Alexander, R. M. Clare, et al.",
    "K. F. Fox, S. L. Cowie, E. M. Wright, et al.",
    "H. C. Gerstein, H. M. Colhoun, G. R. Dagenais, et al.",
    "E. Standl, O. E. Schnell, M. A. Nauck, et al.",
    "G. L. Bakris, M. Agarwal, S. Anker, et al.",
  ];

  const trialNames = [
    "DECLARE-TIMI 58", "DAPA-HF", "EMPEROR-Reduced", "EMPEROR-Preserved",
    "CANVAS Program", "CREDENCE", "VERTIS CV", "SOLOIST-WHF", "SCORED",
    "DELIVER", "FINEARTS-HF", "DAPA-CKD", "EMPA-KIDNEY", "PARADIGM-HF",
    "VICTORIA", "GALACTIC-HF", "PRECISION", "TECOS", "EXSCEL", "REWIND",
    "LEADER", "SUSTAIN-6", "PIONEER-6", "SOUL", "FLOW", "CARMELINA"
  ];

  const studyTypes = [
    "A Randomized Controlled Trial",
    "A Multi-Center Phase 3 Double-Blind Trial",
    "A Prespecified Sub-group Analysis",
    "Post-Hoc Cohort Analysis",
    "A Prospective International Registry Study",
    "A 5-Year Pooled Meta-Analysis",
    "A Real-World Comparative Effectiveness Study",
    "A Mechanistic Biomarker & Hemodynamic Sub-Study",
    "A Randomized Dose-Escalation Trial",
    "A Long-Term Safety and Renal Outcomes Evaluation"
  ];

  const studyPrefixes = [
    `Efficacy and Safety of ${int} versus ${comp} in Patients with ${pop}`,
    `Cardiovascular and Renal Outcomes with ${int} in ${pop}`,
    `Impact of ${int} on Risk of ${out} in ${pop}`,
    `Long-term Mortality and ${out} Outcomes in ${pop} Treated with ${int}`,
    `Mechanisms of Risk Reduction in ${out} with ${int} in ${pop}`,
    `Dose-Dependent Effects of ${int} on Clinical Progression of ${pop}`,
    `Comparative Effectiveness of ${int} and ${comp} for Preventing ${out}`,
    `Subgroup Analysis of Elderly Patients with ${pop} Receiving ${int}`,
    `Renal Protection and ${out} Reduction in Multi-Center Trial of ${int}`,
    `Evaluation of Hospitalization Rates and ${out} in Cohorts with ${pop}`
  ];

  // Variations for background clinical contexts
  const backgroundTemplates = [
    `BACKGROUND: Cardiovascular and metabolic complications represent a primary cause of morbidity in patients presenting with ${pop}. This trial evaluated whether administration of ${int} improves long-term prognosis compared to ${comp}.`,
    `BACKGROUND: Despite standard medical therapy, individuals with ${pop} remain at elevated risk for ${out}. We investigated the clinical efficacy and safety of targeted ${int} therapy.`,
    `BACKGROUND: Microvascular and hemodynamic impairments frequently complicate the clinical course of ${pop}. This multi-center investigation examined the therapeutic profile of ${int} relative to ${comp}.`,
    `BACKGROUND: Optimal therapeutic strategies for mitigating ${out} in real-world cohorts of ${pop} are evolving. This study evaluated the comparative effectiveness and safety of ${int}.`,
    `BACKGROUND: Glycemic control and organ protection remain dual clinical priorities in ${pop}. We sought to quantify the risk reduction in ${out} associated with ${int}.`,
    `BACKGROUND: Acute decompensation and disease progression in ${pop} impose significant clinical burdens. This study examined the disease-modifying potential of ${int} versus ${comp}.`,
    `BACKGROUND: Heterogeneity in clinical response among patients with ${pop} underscores the need for targeted evidence. We conducted a prespecified analysis of ${int} vs ${comp} focusing on ${out}.`,
    `BACKGROUND: Progressive renal decline and adverse cardiovascular events are tightly linked in ${pop}. We evaluated the renoprotective and cardioprotective outcomes of ${int}.`,
    `BACKGROUND: Long-term clinical registry data regarding ${int} in diverse populations with ${pop} remain crucial for evidence-based guidelines. We analyzed event rates for ${out}.`,
    `BACKGROUND: Elderly and high-risk subgroups with ${pop} face heightened vulnerability to treatment-related adverse events. This trial evaluated the risk-benefit profile of ${int}.`
  ];

  // Variations for study methodology
  const methodTemplates = [
    (sample: string, followup: number, sites: number, dose: string) => 
      `METHODS: In a double-blind, randomized trial across ${sites} international centers, ${sample} participants with ${pop} were assigned (1:1) to receive ${int} (${dose}) or ${comp} once daily. The primary endpoint was time to first occurrence of ${out}, evaluated over a median follow-up of ${followup} months.`,
    (sample: string, followup: number, sites: number, dose: string) => 
      `METHODS: We conducted a prospective multi-center cohort study enrolling ${sample} consecutive patients diagnosed with ${pop}. Participants received either ${int} or ${comp} as part of routine care, with median surveillance extending to ${followup} months for primary composite endpoints including ${out}.`,
    (sample: string, followup: number, sites: number, dose: string) => 
      `METHODS: In a prespecified subgroup and biomarker sub-study across ${sites} clinical sites, ${sample} patients with baseline ${pop} were randomized to ${int} or ${comp}. Serial measurements of clinical indicators and rates of ${out} were tracked over ${followup} months.`,
    (sample: string, followup: number, sites: number, dose: string) => 
      `METHODS: Utilizing a real-world comparative effectiveness design across ${sites} health networks, ${sample} propensity-score matched patients with ${pop} initiating ${int} vs ${comp} were followed for ${followup} months to assess incidence of ${out}.`,
    (sample: string, followup: number, sites: number, dose: string) => 
      `METHODS: A multi-cohort trial was performed on ${sample} subjects with ${pop} receiving ${int} (${dose}) or standard ${comp}. Primary outcomes were adjudicated by an independent endpoint committee focusing on ${out} during a median follow-up of ${followup} months.`
  ];

  // Variations for study results
  const resultTemplates = [
    (hr: string, ciLow: string, ciHigh: string, pVal: string, activeEv: string, ctrlEv: string, saeActive: string, saeCtrl: string) => 
      `RESULTS: Over a median follow-up, the primary composite outcome of ${out} occurred in ${activeEv}% of patients in the active ${int} group compared with ${ctrlEv}% in the control group (hazard ratio [HR], ${hr}; 95% confidence interval [CI], ${ciLow} to ${ciHigh}; P=${pVal}). Rates of serious adverse events were comparable (${saeActive}% vs ${saeCtrl}%).`,
    (hr: string, ciLow: string, ciHigh: string, pVal: string, activeEv: string, ctrlEv: string, saeActive: string, saeCtrl: string) => 
      `RESULTS: Patients receiving ${int} achieved a significantly lower incidence of ${out} compared to control (${activeEv} vs ${ctrlEv} events per 1,000 patient-years; HR ${hr}; 95% CI, ${ciLow} to ${ciHigh}; P=${pVal}). Consistent therapeutic benefit was observed across prespecified subgroups including age and baseline renal function. Discontinuation due to adverse effects occurred in ${saeActive}% vs ${saeCtrl}%.`,
    (hr: string, ciLow: string, ciHigh: string, pVal: string, activeEv: string, ctrlEv: string, saeActive: string, saeCtrl: string) => 
      `RESULTS: The primary endpoint of ${out} was reached in ${activeEv}% of patients receiving ${int} and ${ctrlEv}% receiving ${comp} (HR ${hr}; 95% CI, ${ciLow} to ${ciHigh}; P=${pVal}). Significant preservation of organ function was noted. Treatment-emergent adverse events were reported in ${saeActive}% of active patients vs ${saeCtrl}% of controls.`,
    (hr: string, ciLow: string, ciHigh: string, pVal: string, activeEv: string, ctrlEv: string, saeActive: string, saeCtrl: string) => 
      `RESULTS: Active treatment with ${int} led to a marked risk reduction in ${out} (HR ${hr}; 95% CI, ${ciLow} to ${ciHigh}; P=${pVal}). The primary outcome incidence was ${activeEv}% in the intervention arm vs ${ctrlEv}% in the comparator arm. Subgroup analyses confirmed consistent efficacy across baseline disease severities.`
  ];

  // Variations for conclusions
  const conclusionTemplates = [
    `CONCLUSIONS: Among patients with ${pop}, therapy with ${int} significantly reduced the risk of ${out} compared to ${comp}, supporting its use as a core foundational therapy.`,
    `CONCLUSIONS: In this multi-center clinical study, ${int} demonstrated robust cardiorenal efficacy and a favorable safety profile in patients with ${pop}, markedly attenuating rates of ${out}.`,
    `CONCLUSIONS: Real-world evidence confirms that early initiation of ${int} in ${pop} yields sustained clinical protection against ${out} with minimal treatment-emergent toxicity.`,
    `CONCLUSIONS: Subgroup findings indicate that the clinical benefits of ${int} on ${out} extend across the full spectrum of patient risk in ${pop}, irrespective of baseline glycemic status.`,
    `CONCLUSIONS: These findings establish ${int} as an effective intervention for reducing ${out} in ${pop}, with significant implications for clinical practice guidelines.`
  ];

  const buildUniqueAbstract = (index: number): string => {
    const sampleSize = (1100 + ((index * 317) % 18500)).toLocaleString();
    const followupMonths = 12 + ((index * 7) % 48);
    const sitesCount = 18 + ((index * 13) % 240);
    const dose = index % 2 === 0 ? "10 mg" : "25 mg";

    const hrVal = (0.64 + ((index % 28) * 0.01)).toFixed(2);
    const ciLower = (parseFloat(hrVal) - 0.09).toFixed(2);
    const ciUpper = (parseFloat(hrVal) + 0.11).toFixed(2);
    const pVal = index % 5 === 0 ? "<0.001" : index % 3 === 0 ? "0.002" : "0.014";

    const activeEv = (6.2 + ((index % 40) * 0.3)).toFixed(1);
    const ctrlEv = (parseFloat(activeEv) + 2.5 + ((index % 15) * 0.2)).toFixed(1);

    const saeActive = (3.1 + ((index % 12) * 0.4)).toFixed(1);
    const saeCtrl = (3.4 + ((index % 10) * 0.4)).toFixed(1);

    const bgText = backgroundTemplates[index % backgroundTemplates.length];
    const methodText = methodTemplates[index % methodTemplates.length](sampleSize, followupMonths, sitesCount, dose);
    const resultText = resultTemplates[index % resultTemplates.length](hrVal, ciLower, ciUpper, pVal, activeEv, ctrlEv, saeActive, saeCtrl);
    const conclusionText = conclusionTemplates[index % conclusionTemplates.length];

    return `${bgText}\n${methodText}\n${resultText}\n${conclusionText}`;
  };

  // Process base papers and upgrade generic abstracts
  const result: Paper[] = existingPapers.map((paper, idx) => {
    if (!paper.abstract || paper.abstract.includes("Optimal clinical outcomes remain a key priority")) {
      return {
        ...paper,
        abstract: buildUniqueAbstract(idx + 1)
      };
    }
    return paper;
  });

  const existingTitles = new Set(result.map(p => p.title.toLowerCase().trim()));
  let index = result.length + 1;

  while (result.length < targetCount) {
    const trial = trialNames[index % trialNames.length];
    const journal = journals[index % journals.length];
    const authors = authorsList[index % authorsList.length];
    const year = (2017 + (index % 10)).toString();
    const prefix = studyPrefixes[index % studyPrefixes.length];
    const stType = studyTypes[index % studyTypes.length];

    const title = `${prefix}: ${stType} (${trial} Study #${index})`;
    const titleKey = title.toLowerCase().trim();

    if (!existingTitles.has(titleKey)) {
      existingTitles.add(titleKey);
      const doi = `10.1016/j.${journal.toLowerCase().replace(/[^a-z]/g, '')}.20${year.slice(-2)}.${1000 + index}`;

      result.push({
        id: `paper-${Date.now()}-${index}`,
        title,
        authors,
        journal,
        year,
        doi,
        abstract: buildUniqueAbstract(index),
        titleAbstractDecision: ScreeningStatus.PENDING,
        fullTextDecision: ScreeningStatus.PENDING,
        finalDecision: ScreeningStatus.PENDING,
        extractedData: {},
        extractionCompleted: false
      });
    }

    index++;
    if (index > targetCount * 5) break;
  }

  return result;
}
