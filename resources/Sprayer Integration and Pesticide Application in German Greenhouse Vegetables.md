# Sprayer Integration and Pesticide Application in German Greenhouse Vegetables

## Executive summary

Professional German greenhouse vegetable operations (tomato, cucumber, lettuce) typically apply plant protection products with hydraulic sprayers: hand‑held guns and backpack units in small houses, and pipe‑rail or trolley‑mounted vertical boom sprayers in modern SME and large greenhouses. Low‑volume fogging or nebulizing devices are also common, mainly for blanket treatments of the entire greenhouse volume rather than targeted hotspots. Precision, canopy‑sensing “target sprayers” with APIs exist in orchards (e.g. Munckhof VariMAS with GPS/ISOBUS and vision‑based canopy detection), but these are orchard/open‑field focused and not yet standard in vegetable greenhouses.[^1][^2][^3][^4][^5][^6][^7]

For German SME greenhouses, pesticide application is still largely operator‑driven: a grower or spray operator mixes product in a central tank, sets pressure/flow, and then either walks the rows with a gun/backpack or drives a trolley/automatic boom along pipe rails, typically applying blanket sprays across zones or whole compartments. Some automatic greenhouse booms have programmable zones and irrigation/fertilizer control software (e.g. REGA‑3 irrigation boom), showing that task‑map and zone‑based execution is technically feasible.[^8][^6][^9][^1]

Legally, every professional plant protection application must be logged under Article 67 of Regulation (EC) 1107/2009 and §11 of the German Plant Protection Act; Implementing Regulation (EU) 2023/564 tightens content and moves records to mandatory electronic, machine‑readable form by 2027. From 2026 Germany requires expanded data fields (EPPO crop codes, BBCH stage, geo‑ or layout‑based location, operator identity, etc.) even if the farm still keeps paper records, and records must be kept for at least three years. Pre‑harvest intervals (PHI) are part of product labels and must be respected to avoid excessive residues, with enforcement via official residue monitoring and compliance inspections.[^10][^11][^12][^13][^14][^15][^16]

For Vigil, this means: 
- Closing the loop fully automatically via direct integration to vegetable greenhouse sprayers is not yet generally possible; only a few high‑end spray systems (mainly orchard sprayers) expose GPS/ISOBUS‑style task interfaces.[^4][^5]
- However, legal and advisory infrastructure strongly pushes growers toward digital spray logs and structured, machine‑readable records, and tools like Farmable already offer PPP‑compliant digital logging and tasking.[^17][^18]
- A pragmatic path is to integrate with digital spray‑log / farm‑management tools and to capture structured “sprayed what/where/when/by whom” events from the operator or from compatible sprayer task‑controllers, while keeping the physical triggering (start/stop) with the grower or sprayer computer.

The sections below detail sprayer hardware, control interfaces, process roles, record‑keeping law, and practical implications for integration.

## Sprayer types used in greenhouses

### Hydraulic vs low‑volume/fog sprayers

Greenhouse pesticide application equipment is broadly divided into hydraulic sprayers (water as carrier under pressure, 40–1000 psi) and low‑volume (LV) sprayers that generate fine mist or fog. Hydraulic sprayers use pumps and nozzles on booms or hand guns to wet foliage to the point of “wet” or “drip,” typically producing 200–400 µm droplets; LV devices produce much smaller droplets (50–100 µm mist or even finer fog) that float and cover large volumes with less active ingredient but higher drift and evaporation risk.[^19][^20][^21]

In German under‑glass vegetable production, practice‑oriented guidance notes three traditional device groups: 
- Hand‑held spray guns connected to hoses. 
- Backpack sprayers (manual or motorized). 
- Fogging/nebulizing devices (thermal or cold foggers) that mist the entire house.[^6][^7]

These are increasingly complemented or replaced by fixed or mobile boom systems (“Düsenverbände in Form von Spritzgestängen”), which give better dosage control and uniformity.[^9][^6]

### Hand‑held and backpack sprayers

Hand‑held spray guns and knapsack/backpack sprayers are common in smaller or older greenhouses, and for spot treatments or small compartments. They are inexpensive and flexible but coverage and dosage depend heavily on the operator’s walking speed, distance to canopy, and technique, which makes uniform application and exact dosage difficult. These devices are typically used as blanket sprayers within the treated block: even when only part of a row is infested, the operator tends to treat entire bays or rows to ensure coverage and account for unseen pests.[^22][^23][^1][^6]

### Pipe‑rail and trolley sprayers

Modern SME and larger greenhouses for high‑wire crops (tomatoes, cucumbers, peppers) often use pipe‑rail systems under the crop rows, which carry both heating pipes and rail‑guided trolleys for spraying and crop work. Commercial examples include:[^24][^25][^26][^27]
- Bogaerts MSE/MST: mobile hand‑operated electric or fuel‑powered pipe‑rail sprayers with 2 m vertical booms, 200 L tank, clean‑water tank, membrane pump, for vertical crops like tomatoes and peppers.[^25][^24]
- Precimet PS‑600: high‑pressure spraying trolley with 600 L tank, designed for medium‑sized greenhouses with tomatoes, cucumbers and flowers.[^28]
- Berg Hortimotive Meto spray trolley: user‑friendly spray trolley that runs on pipe rails, speed‑controlled up to 70 m/min.[^29]

Research and extension in Baden‑Württemberg note that in most horticultural farms, PPPs in greenhouses are still applied with hand‑held sprayers; fixed/automatic booms are effective for flat crops but not widely used in room crops like tomatoes and cucumbers because of cost and limited manufacturer interest, though some vertical boom sprayers (e.g. Maruyama MSC1‑105 S) provide good coverage. At the same time, government guidance highlights that for “modern under‑glass farms” boom systems on trolleys or irrigation booms are increasingly adopted for better dosage and uniformity.[^6][^9]

### Automatic spray robots and booms

Several vendors now offer automatic pipe‑rail spray robots for horticulture: 
- Bogaerts Qii‑Jet TAH 342: an automatic pipe‑rail spray machine for greenhouse horticulture, with horizontal boom and downward vertical booms for crops on gutters; internal pump unit and automatic travel on rails.[^30]
- HSE 300 automatic greenhouse sprayer: a pipe‑rail sprayer where the operator programs travel length and liquid amount; the machine then runs automatically on heating pipes, with adjustable speed and manual steering for row changes.[^31]
- Royal Brinkman spray robots and booms for horticulture: vertical boom sprayers and spray robots used in greenhouse vegetables (tomatoes, peppers, cucumbers) and ornamental crops.[^32]

For irrigation rather than PPPs, systems like the REGA‑3 monorail boom support detailed zone selection, speed and cycle configuration from an office computer, with magnets or radio‑frequency triggers to delimit irrigation zones and software that stores each order. This shows that zonal tasking via software is already established for liquids in greenhouses even if PPP application modules are not yet standard.[^8]

### Target vs blanket spraying in greenhouses

Low‑volume foggers/nebulizers effectively blanket the entire greenhouse atmosphere with PPP droplets; they are efficient in labour and volume but give poor control over deposit distribution, with losses at leaks and condensation on non‑target surfaces. Hand‑sprayed guns and backpack sprayers are also practically used as blanket sprayers within the operator’s block because operators generally treat entire bays/rows rather than micro‑patches, and water volume tends to be high, causing drip losses.[^7][^9][^6]

True “target spraying” in the sense of canopy‑sensing variable‑rate systems is further advanced in orchards and specialty crops than in greenhouse vegetables. Sensors such as ultrasonic, infrared, lidar and stereo vision have been used to characterize canopies and drive real‑time nozzle control, reducing spray volume by 20–50% while maintaining coverage. Munckhof’s Vision Spray technology, integrated into orchard sprayers, uses laser sensing to map height, shape and density of trees and controls PWM nozzles so that nozzles shut off in gaps and adjust dosage to foliage density.[^33][^34][^3]

There is research into canopy scanning for greenhouse spray applications (e.g. laser scanning sensors to characterize greenhouse canopies for improved application), but commercial canopy‑sensing sprayers are still mainly oriented to orchards rather than tomato/cucumber houses. The norm in German SME vegetable greenhouses remains blanket or semi‑blanket spraying of entire compartments or sections rather than fine‑grained, per‑plant hotspot application.[^35][^36]

## What is typical for German SME greenhouse vegetables?

### Crop systems and pest management philosophy

German under‑glass vegetable production is dominated by tomatoes, cucumbers and field salad/lettuce, with large heated glasshouse complexes but also many SME operations. Substrate‑based production (rockwool, coco, etc.) is standard in heated tomato and cucumber houses, with precision fertigation and climate control; plant protection relies heavily on biological control (beneficial insects, mites, etc.), especially in integrated and organic systems. Experience from comparable northern European greenhouse sectors shows that biological control agents are used on more than 90% of greenhouse vegetable area, with chemical pesticides applied to less than 30% of area, and fungicides dominating chemical use in cucumbers while insecticides are more common in tomatoes and lettuce. This aligns with German IPM policy, which requires that chemical PPPs be used only at the necessary minimum after other measures are exhausted.[^37][^38][^39][^40][^41][^42]

The practical implication is that large numbers of small, frequent insecticide sprays are avoided in favour of biologicals, but fungicide and growth regulator sprays still occur, especially under high disease pressure or in non‑organic SMEs.[^41][^42]

### Equipment norms in under‑glass vegetable farms

German and regional advisory services describe current greenhouse PPP technology as follows: 
- In many horticultural farms, PPPs are still applied in greenhouses with hand‑held sprayers (spray guns, backpack units).[^9]
- Fogging/nebulizing devices are used, particularly for whole‑house treatments, but they are criticized for poor control over deposit distribution and environmental losses.[^7][^6]
- In “modern under‑glass operations,” nozzle booms mounted on trolleys or irrigation booms are increasingly deployed for vegetables, because they deliver more precise dosage and even coverage; smaller farms can use portable or wheeled booms, larger units retrofit or specify booms on irrigation trolleys.[^6]

Commercial offer reflects this: vendors such as Royal Brinkman, Bogaerts, Precimet, and others market high‑pressure spray trolleys and automatic pipe‑rail sprayers specifically for tomatoes and cucumbers. High‑wire trolleys used for crop work (pruning, harvesting) are also ubiquitous in modern greenhouses, indicating that rail‑based mobility is standard infrastructure.[^2][^26][^27][^24][^25][^28][^30]

Overall, for German SME under‑glass vegetable operations, the default equipment picture is: 
- Small/simple SME: backpack or hand‑gun hydraulics; occasional fogging. 
- Medium/advanced SME: centralized tank + high‑pressure pump feeding manual or semi‑automatic pipe‑rail spray trolleys with vertical booms, plus occasional fogging for whole‑house treatments. 
- Large high‑tech complex: automatic or semi‑automatic pipe‑rail spray robots, often integrated with centralized mixing, but still largely running blanket programs at compartment/zone level rather than per‑plant hotspot maps.[^1][^2][^9][^6]

### Target vs blanket for German SMEs

There is increasing awareness around calibration, droplet size and “seeing the canopy from the droplet’s perspective” in greenhouse vegetables, but most practical advice is about optimizing blanket applications: nozzle selection, boom height/orientation, travel speed, water volume, rather than about highly localized hotspot spraying. Pipe‑rail boom sprayers are calibrated per canopy architecture and row spacing and then used to treat complete rows or compartments at a fixed application rate.[^43][^24][^1]

Given the labour and equipment constraints in SMEs, when a pest hotspot is detected, the usual reaction is: 
- Local biological release or cultural action (remove infested plants, introduce extra beneficials) for insects/mites. 
- Compartment‑level or block‑level fungicide spray for diseases, often across a whole house section, not just visibly affected plants.[^42][^41]

Thus from Vigil’s perspective, the realistic “target” resolution for chemical sprays in SME greenhouse vegetables is not per‑plant but per compartment/zone/row segment. Fine‑scale hotspot mapping is more naturally leveraged to steer scouting and biological control than to command ultra‑localized spray events with today’s equipment base.

## Digital interfaces and APIs on sprayers

### Orchard sprayers with ISOBUS, GPS, and data exchange

Munckhof Fruit Tech Innovators provides one of the most advanced examples of digitally integrated sprayers. Its orchard sprayers (e.g. VariMAS) now ship with ISOBUS connections that integrate directly with Agromanager, a fruit‑farm management system. Features include:[^4]
- Upload of “verified spray programs” from Agromanager to the sprayer as task maps, which the sprayer then executes using GPS guidance, reducing driver error.[^4]
- Recording of time, spray medium usage, and fuel consumption on the machine, with automatic transmission back to Agromanager for mandatory crop registration.[^4]
- Integration with high‑precision “Vision Spray” technology that uses lasers to map tree positions, gaps, canopy height and density, then opens/closes nozzles and modulates dosage accordingly, saving 20–40% spray volume.[^3]

A separate “high‑precision fruit cultivation” option further allows converting drone imagery into task maps for variable‑rate spraying at the individual tree level. These systems demonstrate that an external application can define where and how much to spray and receive detailed as‑applied logs.[^5]

### Greenhouse booms and irrigation systems with software

REGA‑3 monorail irrigation booms for greenhouses offer an office‑computer‑based control system: operators can configure nutrients, irrigation speed, irrigation cycles, and select zones to irrigate; the software keeps records of every order. Control options include magnets on the rail to define irrigation zones or a radio‑frequency control system.[^8]

Although REGA‑3 is marketed for irrigation, it shows how monorail booms can be wired into software systems with zonal control, nutrient recipes, and stored histories. If PPP modules are added or if PPPs are applied via the same booms (which is technically feasible but subject to hygiene/contamination constraints), such systems could expose a natural integration point for zone‑based spray commands or log retrieval.

Automatic greenhouse spray robots such as Bogaerts Qii‑Jet and HSE 300 already use programmable travel length and application volume inputs, but publicly documented interfaces focus on local programming rather than remote APIs. Most current offerings assume the operator configures tasks on the device’s control panel, not via open networked APIs.[^31][^30]

### Berthoud, Hardi, Agrifac, Rega, Munckhof, Wagner

The brands you listed are heterogeneous and not all are focused on greenhouse vegetables:

- **Berthoud**: French manufacturer of agricultural and vineyard sprayers, including tractor‑mounted, trailed and self‑propelled field sprayers; no evidence of a greenhouse‑specific pipe‑rail sprayer line, but their field sprayers increasingly include precision farming interfaces and ISOBUS terminals.[^23][^44]
- **Hardi**: global sprayer manufacturer; portfolio includes backpack, hand‑held, boom, trailed and self‑propelled sprayers. Hardi’s “trolley sprayers” are marketed for greenhouse crops and small‑scale horticulture, but these are simple hydraulic units (tank + pump + hose + gun or boom) with no documented digital API; digitalization occurs mainly in large field sprayers with rate controllers and ISOBUS.[^45][^46][^23]
- **Agrifac**: manufacturer of self‑propelled field sprayers with high‑end precision farming and telemetry (GPS, section control etc.), but not greenhouse‑oriented.[^47]
- **Rega**: in the German context, REGA GmbH builds irrigation and watering equipment, including drip systems and greenhouse irrigation booms; the REGA‑3 monorail boom includes optional office‑computer control and software but is marketed as irrigation, not PPP. Elsewhere “Rega” also brands stainless steel pneumatic hand sprayers, but these are standalone low‑tech units.[^48][^49][^50][^8]
- **Munckhof**: specializes in orchard and fruit sprayers with advanced digital integration (ISOBUS, GPS, drone‑based task maps) and canopy sensors as described above, plus collaborations with Agromanager and AI providers.[^51][^3][^5][^4]
- **Wagner**: Wagner is best known for paint‑spraying and surface‑coating equipment; some Wagner subsidiaries also offer agricultural/greenhouse misting solutions, but there is little evidence of PPP‑specific digital APIs for greenhouse vegetables in Germany.

The net picture: precision data interfaces (ISOBUS, task maps, cloud connections) are clearly established for orchard and field sprayers (Munckhof, Agrifac, Hardi, Berthoud) but not widely documented for greenhouse PPP sprayers used in tomatoes/cucumbers/lettuce. Greenhouse irrigation booms (REGA‑3) show office‑software integration but not necessarily open APIs for third‑party applications.[^46][^23][^5][^8][^4]

### What does this mean for potential APIs?

There is no evidence of a widely used, standardized open API on greenhouse PPP sprayers that would let an external system program fine‑grained spray tasks by zone and retrieve as‑applied logs out‑of‑the‑box. Instead, integration opportunities cluster around: 
- ISOBUS/Task‑Controller interfaces on certain orchard/field sprayers (e.g. Munckhof) that already talk to cloud farm‑management systems like Agromanager.[^5][^4]
- Proprietary PC/PLC interfaces on greenhouse irrigation booms or spray trolleys (REGA‑3, HSE 300, Qii‑Jet) that can be extended or bridged but are not yet documented as open APIs.[^30][^31][^8]
- Farm‑management and digital spray‑log systems (Farmable, Agromanager, others) that already maintain structured PPP logs and sometimes send task maps to sprayers.[^17][^4]

For Vigil, the more realistic near‑term integration layer is the farm‑management / spray‑log platform rather than the sprayer hardware itself, except in niche cases where a high‑end sprayer with ISOBUS and cloud connectivity is already in place.

## End‑to‑end process: who decides, how products are chosen, and how dosage is tracked

### Decision‑making roles

Under German integrated plant protection policy, all professional growers must apply integrated pest management (IPM) principles, which prioritize non‑chemical methods and limit PPP use to the necessary minimum. In commercial greenhouse vegetables this typically manifests as:[^40][^37]
- **Grower/operation manager**: has ultimate responsibility for plant protection strategy and legal compliance; often holds the professional PPP user certificate. 
- **Crop consultant / chemical advisor**: many operations rely on external advisors from cooperative services, input suppliers, or independent consultants for specific spray recommendations, especially for fungicides and growth regulators; advisory services are explicitly referenced in sector‑specific IPM guidelines.[^52][^53]
- **Scout / crop worker**: scouts (internal or external) detect pests and diseases in the crop, often supported by sticky traps and targeted inspections; in some projects, advanced sensing (e.g. vision systems) is used but human scouting remains primary.[^40][^42]
- **Spray operator**: the person who actually mixes and applies PPPs; under EU law this “professional user” must be recorded in the spray log and is responsible for following label conditions.[^11][^14]

The practical workflow is: scout detects a problem; consultant or manager interprets severity and risk in the IPM framework; if thresholds are exceeded and biological options are exhausted or insufficient, the manager/consultant prescribes a PPP treatment; the spray operator executes and records the application.

### Product choice and label interpretation

Product selection is governed by: 
- National authorisation: only PPPs authorised by the German BVL for the specific crop and use can be applied.[^54][^55]
- IPM and NAP guidance: the German National Action Plan for Plant Protection favours low‑risk and non‑chemical measures; specific crop guidelines may recommend particular sequences or limits.[^37][^40]
- Advisor recommendations: agronomists and cooperative advisors frequently provide spray programs aligned with label restrictions and resistance management guidelines.[^52][^17]
- Label constraints: each PPP label specifies dose, application timing, maximum number of applications per crop/season, re‑entry intervals (REI) and pre‑harvest intervals (PHI).[^55][^16]

In high‑tech substrate tomato/cucumber systems, there is also pressure from retailers and certification schemes (GLOBALG.A.P., organic standards) to minimize residues and restrict certain actives, which further shapes product choice and frequency.[^12][^56]

### Dilution, dosage and tracking

Greenhouse PPP guidance in Germany stresses the difficulties of accurate dosing with hand‑held guns and knapsacks: water volumes are often excessive, and actual application rate depends on operator behaviour. For boom systems, advisors recommend measuring canopy architecture and row layout to calculate application rates and calibrate nozzle size, pressure, and travel speed. In advanced greenhouses, a central tank and pump outside the growing area prepares spray solution, which is then delivered via hoses to trolleys or booms; travel speed and nozzle configuration determine the effective rate.[^43][^1][^9][^6]

Dilution and dosage tracking is primarily documented in the spray log as applied PPP amount per area (e.g. litres per hectare) and sometimes per volume or surface unit for greenhouse compartments. Some digital farm‑management tools (e.g. Farmable) provide built‑in tank mix calculators and dosage tools tied to label data, and automatically log dosage parameters alongside treatments.[^13][^14][^17]

Currently, most greenhouses rely either on: 
- Paper templates or spreadsheets to record application details (product, amount used, treated area), or 
- Dedicated farm‑management software or cooperative platforms that support PPP logs.

Manual entry remains common, although the coming legal requirements are accelerating adoption of digital tools.[^18][^14]

## Legal framework for application records and PHI

### Record‑keeping obligations

At EU level, Article 67 of Regulation (EC) 1107/2009 has for years required professional users of plant protection products to maintain records of the products they use, keeping them for at least three years and making them available to competent authorities upon request. The new Implementing Regulation (EU) 2023/564 defines the content and format of these records:[^57][^58]
- Records must include product name, authorisation number, time and dose, area treated, and crop; 
- They must be kept in an electronic, machine‑readable format; 
- Each use must be recorded “without undue delay,” and if initially recorded on paper, must be converted into the electronic format within 30 days; 
- Member States may adjust deadlines but not the requirement for electronic, machine‑readable records.[^11]

Germany implements these EU rules through the Plant Protection Act (Pflanzenschutzgesetz, PflSchG), particularly §11 on recording and information duties, and through state‑level guidance from plant protection services. Recent German guidance (e.g. Brandenburg, NRW) specifies that from 1 January 2026 an expanded set of data fields is mandatory, and that Germany will use the 1 January 2027 deferral option for mandatory machine‑readable format while recommending early adoption.[^14][^15][^13]

State extension services outline the minimum data to record per application, including: 
- Crop with EPPO code and, where relevant, BBCH growth stage. 
- Plant protection product name and national authorisation number. 
- Dose (rate) and unit. 
- Location (field ID, GPS coordinates, or, for greenhouses, a layout‑based unit that can be determined via a site plan).[^13][^14]
- Size of treated unit. 
- Application date (and time where label restrictions demand). 
- Name of the operator (professional user) performing the application.[^14][^13]

Records must be kept “unverzüglich” (without undue delay) and stored for at least three years; both farm managers and contractors (e.g. custom sprayers) have recording duties, and inspectors from plant protection services and cross‑compliance auditors can inspect these records.[^13][^14]

### Digital spray logs and third‑party platforms

Regulation (EU) 2023/564 is explicitly pushing toward digital, machine‑readable spray logs, and sector commentary notes that while farmers historically could keep hand‑written records, this made data collection and regulation difficult. From 2026 onward, professional users must still record all uses promptly, and although full electronic transfer can be delayed to 2027, the expanded content requirements apply immediately; regulators and advisory companies see digital tools as the most practical way to handle EPPO codes, BBCH stages and standardized formats.[^59][^18][^57][^11][^14]

Farmable’s documentation, for example, explains how its platform captures PPP product details, dosage, timing, geospatial field IDs, EPPO and BBCH codes in a machine‑readable format that complies with Regulation 2023/564, and allows cooperatives and advisors to manage records across multiple farms. It supports real‑time entry via an app and exports records as CSV or PDF on demand, effectively acting as a digital spray log backbone.[^18][^17]

For Vigil, this means digital spray‑log platforms are emerging as the de facto integration layer between field operations (sprayers) and regulatory reporting, exposing structured “what, where, when, who” data in standard formats even if sprayer hardware lacks open APIs.

### PHI (Pre‑Harvest Interval) and enforcement

The pre‑harvest interval (PHI) is defined as the minimum number of days that must pass between the last PPP application and harvest to ensure residues decline to at or below the maximum residue limit (MRL) set for that active on that crop. PHI values are derived from residue trials and are printed on PPP labels; they vary by crop, dose and climate and are often accompanied by a maximum number of applications per season.[^16][^60][^55]

Observance of PHI is a legal requirement; Germany monitors compliance via official food control sampling and residue analysis, coordinated by BVL and implemented by federal states. As part of integrated plant protection and cross‑compliance schemes, non‑compliance with PHI and other label restrictions can lead to administrative penalties and subsidy reductions, as well as rejection by retailers or certification schemes.[^61][^62][^12][^55][^37]

In practice, PHI tracking is done by: 
- Consulting PPP labels and advisory materials when planning treatments. 
- Recording application dates and products in the spray log. 
- Checking, before harvest or before shipping to retailers, that the PHI has elapsed.[^12][^16]

Digital record systems can automate PHI alerts (e.g. Farmable mentions “smart alerts for product labels compliance”), but there is no universal mandate on how farms implement PHI tracking beyond maintaining accurate logs and respecting label directions.[^17]

### Timing and frequency of sprays

There is limited publicly available quantitative data specific to German SME greenhouse spray cycle counts per pest, but several hints emerge: 
- In greenhouse vegetables under integrated pest management, biological control agents are the main tool against many insect pests (whiteflies, thrips, mites), reducing the number of insecticide sprays; chemical insecticides are used mainly as backup or under severe outbreaks.[^41][^42]
- Fungicide sprays can be more frequent, especially under high humidity and disease pressure; protocols from other regions for greenhouse tomatoes and cucumbers suggest spray intervals of 7–10 days during high risk periods, adjusting by disease presence and climate, but actual frequency in IPM greenhouses is lower when cultural and environmental controls (ventilation, humidity management) are optimized.[^63][^64][^65]
- Maximum number of applications per crop and season is limited by product labels and by resistance management recommendations, which in greenhouses often restrict repeated use of the same mode of action.[^60][^55]

Given the trend toward biological control and retailer pressure, German SME greenhouses are more likely to run intensive biological programs with occasional fungicide and insecticide treatments rather than continuous calendar sprays; the exact frequency is operation‑specific and driven by pest pressure, climate and variety.

## Implications and opportunities for Vigil

### Likely integration points

Given the current hardware and legal landscape, realistic integration points for Vigil are: 
- **Digital spray logs / farm‑management systems**: By integrating with platforms like Farmable, Agromanager or similar PPP loggers, Vigil can both push treatment recommendations (including target zones) and ingest executed spray events (product, dose, area, operator, time) in a machine‑readable format.[^18][^17][^4]
- **Zone definitions and compartment mapping**: Vigil can align its detection maps (rows, compartments, climate sections) with the location identifiers required in PPP logs (e.g. greenhouse section IDs, layout‑based units) for direct traceability.[^14][^13]
- **High‑end sprayers with ISOBUS/task controllers**: In farms that already own Munckhof‑like sprayers with ISOBUS and GPS tasking, Vigil could, via the farm‑management system, generate task maps (spray zone X with product Y at rate Z) and allow the sprayer to execute them automatically, then read back as‑applied logs. This is most immediately applicable to orchard or outdoor segments of mixed operations rather than core vegetable greenhouses.[^5][^4]

### Closing the loop vs confirmation logging

Because most greenhouse PPP sprayers in SME vegetable operations lack open APIs and run stand‑alone controls, full automated closed‑loop control (“Vigil tells sprayer to spray; sprayer executes and reports back without human intervention”) will only be possible in exceptional, high‑tech contexts. The more general pattern will be: 
- Vigil detects pest pressure and proposes a treatment (product, dose, target zone, PHI implications). 
- Manager/advisor accepts, modifies or rejects the recommendation and schedules a spray. 
- Spray operator executes using existing sprayer equipment (hand‑gun, backpack, trolley, boom, fogger). 
- Operator or manager logs the execution in a digital spray log (possibly assisted by Vigil populating default parameters), thus providing “I did this” confirmation data. 

Over time, as digital sprayer task controllers become more common in greenhouses (analogous to REGA‑3 in irrigation and Munckhof in orchards), Vigil could evolve toward generating executable task maps for compatible equipment. For now, building robust human‑in‑the‑loop workflows and deep integration with PPP logging and advisory tools is the most scalable route.

### Granularity of targeting

Given that greenhouse SME sprayers are mostly blanket or compartment‑level tools, Vigil’s treatment planning should treat “zone” as the minimal actionable unit for chemical sprays: 
- Map detections into grower‑defined zones (compartments, bays, row segments) that correspond to how sprayers can physically operate and how spray logs represent treated units.[^13][^14]
- Differentiate between actions that make sense at plant/hotspot scale (e.g. biocontrol releases, rogueing) and actions that are realistically compartment‑level (fungicide sprays, full‑block knock‑down insecticide applications). 
- When recommending chemical treatments, always surface PHI and max‑applications‑per‑season implications, and help the user understand which harvest dates and buyers would be affected, using product label data and local regulatory limits.[^55][^16][^12]

### Data model alignment with regulations

Because Regulation (EU) 2023/564 and German §11 PflSchG specify mandatory data fields for PPP logs, Vigil’s internal treatment model should align with those fields to minimize friction: 
- Include crop EPPO code and BBCH stage for each treatment recommendation and execution record, so these can be transferred directly into compliant logs.[^11][^14][^13]
- Represent treated units with IDs that can be mapped to geospatial or layout identifiers (compartment IDs, row ranges) accepted by digital logs. 
- Track operator identity (or link to user accounts) to support mandatory “name of the user” fields. 
- Store product authorisation numbers and units in structured form.[^54][^14][^13]

By designing around these regulatory structures, Vigil can become a natural source of compliant, machine‑readable PPP use data once operators confirm that treatments were applied.

## Key takeaways

- German SME greenhouse vegetables mainly use hydraulic sprayers (hand‑held guns, backpacks, trolley‑mounted pipe‑rail booms) and occasional foggers; automatic pipe‑rail sprayers and irrigation booms with software control are emerging in modern houses.[^24][^2][^30][^6]
- Precision, canopy‑sensing target sprayers with APIs are commoner in orchards than in greenhouses; Munckhof’s ISOBUS‑connected orchard sprayers integrated with Agromanager exemplify what mature task‑based spraying and bidirectional data exchange look like.[^3][^5][^4]
- For tomatoes, cucumbers and lettuce in German greenhouses, the operational norm for chemical PPPs remains blanket or compartment‑level spraying, with fine‑scale targeting reserved more for biological control and cultural measures than for per‑plant chemical sprays.[^42][^9][^41][^6]
- EU and German law require detailed PPP application records; from 2026 content requirements tighten, and from 2027 records must be electronic and machine‑readable, making digital spray logs unavoidable and creating a natural integration point for systems like Vigil.[^17][^11][^14][^13]
- Given today’s equipment, Vigil should focus on integrating with digital PPP log/management platforms and supporting human‑in‑the‑loop confirmation of treatments, while designing its data model around legal record‑keeping requirements and realistic spray zone granularity rather than assuming fine‑grained automatic sprayer control.

---

## References

1. [Spraying in Vegetable Greenhouses - Sprayers 101](https://sprayers101.com/vegetable-greenhouses/) - I wanted to learn more about how greenhouses used hydraulic sprayers (ie not misting or fogging syst...

2. [Spraying Machines & Trolleys - Royal Brinkman](https://royalbrinkman.com/mechanical-equipment/spraying-equipment-bio-spreaders/spraying-trolleys/) - Royal Brinkman offers a wide range of greenhouse spraying trolleys. Spraying machines for surface tr...

3. [Han Smits on LinkedIn: Machinefabriek Munckhof - Innovatieve spuitinstallaties en oogstmachines](https://www.linkedin.com/posts/han-smits-2370654_machinefabriek-munckhof-innovatieve-spuitinstallaties-activity-7300571033739153408-JyIy) - Stunning technology innovations in #precisionfarming - #OrchardOfTheFuture is now! Good for fruitgro...

4. [Munckhof Fruit Tech Innovators and Agromanager start collaboration for automatic data management and spray registration – Munckhof](https://www.munckhof.org/en/news/munckhof-fruit-tech-innovators-und-agromanager-gehen-kooperation-fuer-automatisches-datenmanagement-und-spruehregistrierung-ein/) - Munckhof Fruit Tech Innovators maintains its leading position by applying the most efficient sprayin...

5. [Munckhof Fruit Tech Innovators launches High-Precision Fruit Cultivation Technology for its Spraying Systems – Munckhof](https://www.munckhof.org/en/news/munckhof-fruit-tech-innovators-launches-high-precision-fruit-cultivation-technology-for-its-spraying-systems/) - The result of a collaboration with Aurea Imaging and Delphy Advies Munckhof Fruit Tech Innovators ma...

6. [Pflanzenschutz im Gewächshaus - Praxis-Agrar.de](https://www.praxis-agrar.de/pflanze/gartenbau/pflanzenschutztechnik-im-unterglasgartenbau) - Beim Pflanzenschutz im Gewächshaus werden üblicherweise Spritzpistolen, Rückenspritzen und Nebelgerä...

7. [Pflanzenschutz | Igeba Gerätebau GmbH](https://igeba.de/anwendungen/pflanzenschutz/) - Im Vergleich zum herkömmlichen Spritzen bietet die effiziente Vernebelung weitere Vorteile: gleichmä...

8. [[PDF] REGA-3 Monorail irrigation boom](https://www.conic-system.com/wp/wp-content/uploads/CAT_RGA_REGA3_1501_ANG.pdf)

9. [Untersuchung zur Minimierung der Bodne- und Luftbelastung durch ...](https://www.landwirtschaft-bw.de/,Lde/Startseite/Service/Untersuchung+zur+Minimierung+der+Bodne-+und+Luftbelastung+durch+Pflanzenschutzmittel+in+Gewaechshaeusern+bei+verbesserter+biologischer+Wirksamkeit) - Das fahrbare Spritzgerät "Maruyama MSC1-105 S" mit senkrechtem Spritzbalken zeichnete sich durch ein...

10. [Proper use - BVL.bund.de](https://www.bvl.bund.de/EN/Tasks/04_Plant_protection_products/04_Users/01_ProperUse/ppp_users_proper_use_node.html) - Farm holders have to keep records of the plant protection products they use. ... pre-harvest interva...

11. [New EU regulation sets rules for recording use of plant protection ...](https://www.ctrlalt-del.com/new-eu-regulation-sets-rules-for-recording-use-of-plant-protection-products-by-professional-users-effective-from-january-1-2026/) - Under the new regulation, professional users of plant protection products will be required to keep r...

12. [National Report on Residues of Plant Protection Products in Food](https://www.bvl.bund.de/EN/Tasks/01_Food/01_tasks/02_OfficialFoodControl/07_ResiduesPlantProtection/ResiduesPlantProtection_node.html) - The four guidelines mentioned above were abolished with the coming into force of Regulation ( EC ) N...

13. [Aufzeichnungspflicht für Pflanzenschutzmaßnahmen](https://www.isip.de/brandenburg/pflanzenschutzdienst/pflanzenschutz-kontrollwesen-risikomanangement/gute-fachliche-praxis/aufzeichnungspflicht-fuer-pflanzenschutzmassnahmen-386662)

14. [Aufzeichnungspflicht gemäß § 11 Pflanzenschutzgesetz](https://www.landwirtschaftskammer.de/landwirtschaft/pflanzenschutz/genehmigungen/aufzeichnung.htm) - Seit 1. Januar 2026 gelten die erweiterten Anforderungen zu den Aufzeichnungen über die Anwendungen ...

15. [Gesetz zum Schutz der Kulturpflanzen (Pflanzenschutzgesetz - PflSchG)](https://www.gesetze-im-internet.de/pflschg_2012/BJNR014810012.html)

16. [Pre-Harvest Interval (PHI) - BioAksxter](https://www.bioaksxter.com/en/pre-harvest-interval-phi) - Pre-Harvest Interval (PHI). The pre-harvest interval (PHI) is the minimum number of days that must p...

17. [Understanding Regulation EU 2023 564: Key Changes for Pesticide ...](https://farmable.tech/digital-pesticide-record-keeping-for-eu-cooperatives-achieve-compliance-with-farmable-enterprise/) - Regulation (EU) 2023/564 mandates that farmers and spray operators using plant protection products (...

18. [The Role of Spray Logs in Agriculture Documentation | Farmable](https://farmable.tech/spray-logs-in-agriculture-documentation/) - Navigate European farming regulations with our guide on spray logs documentation. Stay compliant and...

19. [Sprayers and Spray Application Techniques](https://gpnmag.com/article/sprayers-and-spray-application-techniques/) - Two general types of sprayers are available for greenhouseapplication of pesticides: hydraulic and l...

20. [Get the Most Out of Your Greenhouse Sprayers](https://www.greenhousegrower.com/production/get-the-most-out-of-your-greenhouse-sprayers/) - Several types of sprayers are available commercially for use in greenhouses. Each has benefits and l...

21. [Sprayers and Spray Application Techniques - UMass Amherst](https://www.umass.edu/agriculture-food-environment/greenhouse-floriculture/fact-sheets/sprayers-spray-application-techniques) - Two general types of sprayers are available for greenhouse application of pesticides: hydraulic and ...

22. [Pesticide sprayer machine — The practical guide for farmers & a](https://aspee.com/blog/pesticide-sprayer-machine-the-practical-guide-for-farmers-agribusinesses/) - Coverage vs precision — blanket coverage prefers boom sprayers; targeted pest hotspots prefer knapsa...

23. [HARDI Agricultural Sprayers | Precision Farming Made Easy](https://hardi.com/en/sprayers/all) - Discover HARDI sprayers for agriculture, trusted and reliable, explore full range of HARDI sprayers.

24. [Bogaerts greenhouse logistics MSE](https://platform.innoseta.eu/product/245) - Mobile hand-operated electric pipe rail greenhouse sprayer for vertical crops (e.g. tomatoes, pepper...

25. [Hand operated fuel powered greenhouse vertical boom sprayer](https://platform.innoseta.eu/product/246) - Mobile hand-operated fuel driven pipe rail greenhouse sprayer for vertical crops (e.g. tomatoes, pep...

26. [Trolleys for High-Wire Tomato Growing - Precimet](https://precimet.pl/blog/trolleys-high-wire-tomato-growing/) - Scissor lift trolleys are used in modern greenhouses where plants are grown at height. It is very us...

27. [4m Tomato Cucumber Greenhouse Electric Harvest Pipe Rail ...](https://www.scissorslifttable.com/sale-44943813-4m-tomato-cucumber-greenhouse-electric-harvest-pipe-rail-trolley-scissor-lift-platform.html) - 4m Tomato Cucumber Greenhouse Electric Harvest Pipe Rail Trolley Scissor Lift Platform ; Max. Liftin...

28. [PS-600 Greenhouse high-pressure spraying trolley - Precimet](https://precimet.pl/product/ps-600-greenhouse-high-pressure-spraying-trolley/) - Professional high-pressure spraying trolley with a 600l tank designed for medium-sized greenhouses w...

29. [Berg Meto spray trolley for spraying crops, e.g. tomatoes - YouTube](https://www.youtube.com/watch?v=cuHIt1V50ow) - ... spray trolley you possess a user-friendly spray trolley for effective spraying in your greenhous...

30. [Qii-Jet TAH-342 High - Strawberry spray machine](https://www.bogaertsgl.com/index.php/qii-jet-tah-342-high) - The Qii-Jet TAH 342 High is an automatic pipe rail spray machine for the horticulture in greenhouses...

31. [HSE 300 - Automatic greenhouse sprayer - product video - YouTube](https://www.youtube.com/watch?v=CVL-V03rhyI) - Pipe Rail Trolley Greenhouse - Hortitech 2HD 3.5. Mateusz Maryniaczyk•843 views · 17:57. Go to chann...

32. [Spray Robots and Booms for Horticulture - Royal Brinkman](https://royalbrinkman.com/mechanical-equipment/spraying-equipment-bio-spreaders/spray-robots/) - These vertical boom sprayers are primarily used in ornamental crops like roses and carnations, as we...

33. [Programmable Ultrasonic Sensing System for Targeted Spraying in Orchards](https://www.mdpi.com/1424-8220/12/11/15500) - This research demonstrates the basic elements of a prototype automated orchard sprayer which deliver...

34. [Review of Variable-Rate Sprayer Applications Based on Real](https://www.intechopen.com/chapters/59242) - Precision variable rate spray is one of the research hotspots in the field of modern agriculture spr...

35. [Application Technology Research - Publication : USDA ARS](https://www.ars.usda.gov/research/publications/publication/?seqNo115=381030)

36. [CROPS Clever Robots for Crops - Wageningen - Research@WUR](https://research.wur.nl/en/publications/crops-clever-robots-for-crops/)

37. [Integrated Plant Protection - NAP-Pflanzenschutz.de](https://www.nap-pflanzenschutz.de/en/integrated-plant-protection) - Under Section 3 of the amended German Plant Protection Act, plant protection is allowed to be applie...

38. [[PDF] Market Special: Greenhouse Farming in Germany](https://www.agroberichtenbuitenland.nl/site/binaries/site-content/collections/documents/2011/07/05/marktverkenning-greenhouse-farming-germany/20110507+Marktverkenning+Greenhouse+Farming+Germany.pdf) - The cultivation of glasshouse vegetables in Germany can be divided into three main products: tomatoe...

39. [Tomaten und Gurken kommen ohne Erde aus - Industrieverband Agrar](https://www.iva.de/iva-magazin/schule-wissen/tomaten-und-gurken-kommen-ohne-erde-aus) - Vor 30 Jahren kamen findige Gärtner in den Niederlanden auf die Idee, ihr Gemüse in Gewächshäusern o...

40. [[PDF] National Action Plan - NAP-Pflanzenschutz.de](https://www.nap-pflanzenschutz.de/fileadmin/SITE_MASTER/content/Service/German_NAP_english_Web_2016.pdf) - The aim is that integrated plant protection and the broadening of organic farming lead to demonstrab...

41. [Reduced use of chemical pesticides on greenhouse vegetables](https://www.ssb.no/en/jord-skog-jakt-og-fiskeri/statistikker/jordmil/veksthus/2016-09-27) - In 2015, biological control agents were applied to 90 per cent of the area of edible crops in greenh...

42. [Pest management in organic greenhouse horticulture](https://research.wur.nl/en/publications/pest-management-in-organic-greenhouse-horticulture/)

43. [Topics](https://sprayers101.com/greenhouse-vegetable/)

44. [BERTHOUD - Specialist in agricultural and wine-growing spraying](https://agtech.berthoud.com) - BERTHOUD is a French specialist manufacturer of sprayers for treating agricultural plots and vines.

45. [HARDI KENYA TROLLEY SPRAYER](https://hardi.co.ke/hardi-kenya-trolley-sprayer/) - Hardi Kenya's 200, 300, 400 and 600 litre Trolly Sprayers are purposed-built to provide versatility ...

46. [Sprayers from HARDI](https://hardi.com/en/sprayers)

47. [A Comparison of Agricultural Spraying Equipment: Drag-Type vs ...](https://ljtechag.com/a-comparison-of-agricultural-spraying-equipment-drag-type-vs-self-propelled/) - Self-propelled sprayers offer advanced technology, precision spraying, and environmental benefits, m...

48. [2.5L Rega 316 Ss Pneumatic Sprayer](https://rega.au/product/2-5l-rega-316-ss-pneumatic-sprayer/)

49. [Rega Gmbh Beregnungsgeräte-anlagenbau - Kompass](https://lb.kompass.com/c/rega-gmbh-beregnungsgerate-anlagenbau/de652049/)

50. [Suspended irrigation boom - All the agricultural manufacturers](https://www.agriexpo.online/agricultural-manufacturer/suspended-irrigation-boom-4178.html) - Find your suspended irrigation boom easily amongst the 15 products from the leading brands (Conic Sy...

51. [Per boom de oogst sturen | Stimulus Programmamanagement](https://www.stimulus.nl/portfolio/per-boom-de-oogst-sturen/) - Munckhof

52. [[PDF] Crop and sector-specific guidelines on integrated plant protection](https://phytomedizin.org/fileadmin/documents/Verlag/02_SP/09_CSG/0294-sp-2011-CSG-5.pdf) - /EG describes General Principles of Integrated Pest Management advisory services on integrated pest ...

53. [[PDF] Integrated pest management in international cooperation ... - GIZ](https://www.giz.de/en/downloads/giz2018-en-IPM-guideline-web.de.pdf) - They provide information on pest control measures, the use of plant protection and pest control prod...

54. [Plant protection products - BVL.bund.de](https://www.bvl.bund.de/EN/Tasks/04_Plant_protection_products/plant_protection_productsl_node.html) - The BVL is responsible for authorising plant protection products in Germany. It lists plant resistan...

55. [Testing of plant protection products - JKI](https://www.julius-kuehn.de/en/testing-ppp) - On the basis of their results, the BVL decides on the authorization of a PPP in Germany. The JKI tes...

56. [It rains pesticides from greenhouses: The end of a myth ...](https://www.pan-europe.info/resources/reports/2023/12/it-rains-pesticides-greenhouses-end-myth-greenhouses-are-releasing) - This report shows that greenhouses are not closed systems. They do leak toxic substances into the en...

57. [[PDF] records to be k - European Environmental Bureau](https://eeb.org/wp-content/uploads/2022/11/Joint-contribution-to-the-public-cosultation-on-the-plant-protection-products-to-be-kept-by-professional-users.pdf) - Article 67 of Regulation (EC) Regulation requiring professional users of plant protection products t...

58. [Compensatory Application Provisions of Plant Protection Products to ...](https://www.cambridge.org/core/journals/european-journal-of-risk-regulation/article/compensatory-application-provisions-of-plant-protection-products-to-protect-biodiversity/6ECFE739C7F8D1F46AD67EFC474B174B) - professional end users of plant protection products must maintain records of the products they use f...

59. [New Requirements for plant protection product (PPP) record ...](https://www.daera-ni.gov.uk/articles/new-requirements-plant-protection-product-ppp-record-keeping-professional-users) - Regulation (EU) 2023/564 introduces more detailed requirements on how professional users must record...

60. [[PDF] spray guide for field tomato](https://www.perennia.ca/wp-content/uploads/2018/03/Tomato-2022_FINAL.pdf) - Low Crops: 1 kg in 1000 L/ha. High Crops: 2 kg in 2000 L/ha. 4 hours. 1. Suppression in greenhouse t...

61. [Pesticide authorisations put our ground-& drinkingwater at risk](https://www.umweltbundesamt.de/en/topics/pesticide-authorisations-put-our-ground) - Based on the pesticides authorised in Germany, there are about 300 degradation products that can ent...

62. [Genehmigungen und Kontrollen - Landwirtschaftskammer](https://www.landwirtschaftskammer.de/Landwirtschaft/pflanzenschutz/genehmigungen/index.htm)

63. [GREENHOUSE PRODUCTION OF VEGETABLE CROPS GROWN WITH A CLOSED-LOOP FERTIGATION SYSTEM IN A PESTICIDE-FREE ENVIRONMENT](https://www.actahort.org/books/801/801_179.htm)

64. [Dissipation studies of famoxadone in vegetables under greenhouse conditions using liquid chromatography coupled to high-resolution mass spectrometry: putative elucidation of a new metabolite.](https://scijournals.onlinelibrary.wiley.com/doi/10.1002/jsfa.9794) - BACKGROUND Famoxadone is a pesticide that is used to control fungal diseases and its dissipation in ...

65. [a new approach to fungicide application in greenhouses](https://nzpps.org/_journal/index.php/pnzppc/article/view/11678/11528) - Greenhouse pesticide application technologies used by growers include high-volume spraying ... spray...

