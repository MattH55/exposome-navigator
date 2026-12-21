Open Exposures — data release v0.7.0
Open Source Medicine Foundation · https://exposomenavigator.org

WHAT THIS IS
A structured, sourced database of environmental chemical exposures. This release covers drinking water,
food additives, pesticide residues (15 active substances, six foods) and contaminants in children's food:
  * 608 substances (drinking-water substances and sum parameters; EU Union list food additives;
    US-regulated additives with no match on the EU list; pesticides)
  * 2421 limit and reference values (drinking-water limits; JECFA ADIs; US EPA IRIS reference doses;
    EU pesticide ADIs/ARfDs; EU MRLs and US tolerances; EU maximum levels and FDA action levels for
    food for infants and young children)
  * 1479 status records (food additives in the EU, Great Britain, US and Canada; EU
    approval status of pesticide active substances). "not listed in the Union list" records an
    absence search and is NOT a ban.
  * 58 regulatory actions (table `actions`): Federal Register rules and proposed rules found by
    title search, one FDA announcement, and provisions of US state laws quoted from their text.
    The state tracker is incomplete; laws that could not be downloaded are in the gaps log.
  * 40 claim checks (table `claims`): quoted public statements with a finding produced by the
    rule printed in the `rule` column. Findings say what records exist; they are not verdicts.
  * 2429 measured-level summaries (table `measured_levels`): what US monitoring programmes found
    (EPA UCMR 5 for PFAS in public drinking water; USDA Pesticide Data Program for residues in food;
    EPA Air Quality System for outdoor air, where the figures are monitor annual means and are not design values).
    Unlike the other tables, most of these rows are COUNTS COMPUTED BY THIS PROJECT from the publisher's
    result files (see `statistic_basis`). Results below a reporting level are counted as such and never
    replaced by a number. No comparison with a legal limit is made except the publisher's own.
    `measured_reconciliation` lists the checks of the counting method against totals the publisher prints.
    Added in v0.6: FDA Total Diet Study (lead, cadmium, arsenic, mercury in food; reconciled with FDA's summary table),
    EPA Six-Year Review 4 sample results for some regulated drinking-water contaminants (no publisher total; recomputed
    a second way), EPA AQS monitor statistics for 2015-2023 as well as 2024, and EFSA's own 2022 counts for pesticide
    residues in the EU (QUOTED rows, not recalculated).
  * 1325 modelled figures (table `modelled_air_risk`): EPA's AirToxScreen 2020 estimate of lifetime cancer risk
    per million from outdoor air, by state, for the few substances in this database that it covers. MODELLED BY EPA,
    NOT MEASURED; quoted as published and kept in its own table.
  * ATSDR minimal risk levels are in `limits` (limit_type begins "MRL (ATSDR"). So are EPA Human Health Benchmarks for
    Pesticides ("HHBP"), EPA provisional toxicity values ("p-RfD", "p-RfC") and JMPR intakes (jurisdiction FAO-WHO).
  * Added in v0.7: drinking-water limits for every single-substance contaminant in the US and EU tables; the pesticide list
    extended to every pesticide USDA detected in the latest year that has one same-named EU record; US workplace air limits
    (category `occupational`), EU plastic food-contact migration limits (category `food_contact`), England air limit values.
    `regulatory_status` now also holds rows with category `food_contact` and `cosmetics`: these are about those uses,
    NOT about food. Filter on `category` (or `use`) before reading a status as a food status.
  * Outdoor air limits now include WHO guideline levels and interim targets, and EU limit values from two directives;
    read `status` to see which EU values apply now.
  * 56 blood and urine records (table `biomonitoring`): how many NHANES participants had a result and
    how many were at or above the detection limit, quoted from CDC's codebooks. These are UNWEIGHTED counts
    of participants, not population estimates. Averages and percentiles are not included. Rows whose `survey` is the
    Canadian Health Measures Survey quote Health Canada's published detection frequency and carry no counts.
  * 872 health-effect classifications from IARC, the EU CLP Regulation (Annex VI harmonised
    classification), the NTP Report on Carcinogens, US EPA IRIS and Health Canada
  * 2983 PubMed literature records (table `literature`): human systematic reviews / meta-analyses,
    other reviews, and primary human studies, each labelled in `evidence_tier`

FILES
  csv/, json/  one file per table        open_exposures.sqlite  all tables
  reports/     drinking_water.md, food_additives.md, v0_3_additions.md, gaps_summary.md

HOW TO READ THE HEALTH DATA
  health_effects  classifications and assessments, in the classifying body's own wording, with the
                  hazard class or category and its citation
  literature      papers that EXAMINED adverse effects, toxicity or exposure for a substance (MeSH-indexed
                  disease terms in `outcomes_examined`). A listed outcome means the paper studied it, not
                  that an effect was found. Tier 2 reviews may rest on animal or laboratory evidence.
                  Read each paper for its findings. Abstract text is not included.

HOW VALUES WERE OBTAINED
Every value was extracted by software from a downloaded copy of the primary source, never typed in by
hand. Each row carries the source URL, access date and the exact text matched. Literature records were
retrieved from PubMed through NCBI E-utilities using the query stored on each row. Where something could
not be found it is left empty and listed in gaps_log (5685 entries).

LIMITATIONS
  * EFSA acceptable daily intakes are not included in this release.
  * Automated checks confirm each value appears in its cited source; a manual review of a sample is pending.
  * Literature linkage is automatic (MeSH record + article indexing). Some reviews concern a substance
    class (e.g. "PFAS", "sweeteners") that includes the chemical.
  * Outdoor air covers US, EU, England and WHO values; Canadian standards and the other UK nations are not collected.
  * Workplace, food-contact and cosmetics rows exist only for substances already in the database; those lists are far longer.
  * Measured levels cover only substances already in the database. Sources that were asked for and could not be built
    are listed in gaps_log with the reason (table = sources, field = dataset).

This dataset is for information and research. It is not legal or medical advice.
