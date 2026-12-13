export const guideGroups = [
  { id: 'prepare', title: 'Select & prepare', si: 'පැළ සහ ඉඩම සකස් කිරීම', topics: ['nursery', 'land'] },
  { id: 'plant', title: 'Plant & establish', si: 'සිටුවීම සහ මුල් නඩත්තුව', topics: ['planting', 'early'] },
  { id: 'care', title: 'Feed & care', si: 'පෝෂක, ජලය සහ වල් පාලනය', topics: ['fertilizer', 'water'] },
  { id: 'monitor', title: 'Monitor & protect', si: 'වර්ධනය සහ රෝග නිරීක්ෂණය', topics: ['pests', 'growth'] },
  { id: 'harvest', title: 'Shape & harvest', si: 'පඳුර සකස් කර දලු නෙළීම', topics: ['bush', 'plucking', 'mature'] },
]

// One picture per instruction, in the same order as guideData.tasks.
// Descriptions also serve as accessible image alternatives and generation briefs.
export const taskVisuals = {
  nursery: [
    ['Inspect the plant', 'A grower inspecting healthy green tea leaves, a strong stem and side branches on a nursery plant.'],
    ['Check the roots', 'An intact nursery tea root ball with fine roots binding the soil, gently supported by hands.'],
    ['Protect the root ball', 'Close view of an undamaged black nursery grow bag and a compact intact tea root ball beside it.'],
    ['Separate weak plants', 'A healthy tea nursery plant separated from a wilted plant with damaged leaves on a nursery bench.'],
    ['Confirm suitability', 'A Sri Lankan grower consulting an agricultural adviser, with a nursery tea plant and a simple regional map.'],
  ],
  land: [
    ['Test the soil', 'Hands collecting a soil sample beside a small soil test kit on tea plantation soil.'],
    ['Clear obstacles', 'A grower removing weeds and stones from a small planting site with a hand tool.'],
    ['Plan drainage', 'A sloping tea field with clearly visible curved contour rows and shallow drainage channels.'],
    ['Protect the topsoil', 'A hillside tea plot with protective ground cover and scattered shade trees retaining the soil.'],
    ['Mark the spacing', 'A grower using a measuring tape and small wooden stakes to mark spaced tea planting positions.'],
  ],
  planting: [
    ['Separate the soil', 'A freshly dug planting hole with two clearly separate piles: dark fertile topsoil and lighter subsoil.'],
    ['Loosen & drain', 'Hands using a small fork to loosen the base and sides of a planting hole, soil is crumbly with no standing water.'],
    ['Remove the bag', 'Hands carefully peeling a black nursery bag away from a moist tea root ball, keeping the soil ball intact.'],
    ['Position the plant', 'Hands lowering an intact tea root ball upright into the middle of a hole, with the original soil surface level with surrounding ground.'],
    ['Backfill & water', 'Hands gently firming dark topsoil around a newly planted tea seedling while a watering can gently waters the surrounding soil.'],
    ['Mulch with a gap', 'Top oblique view of a young planted tea seedling with a ring of straw mulch and a wide clearly bare soil gap around the stem.'],
  ],
  early: [
    ['Week 1 · Stability', 'A grower gently checking the stable upright stem and fresh leaves of a newly planted tea seedling.'],
    ['Week 2 · Moisture', 'A hand checking soil moisture next to a young tea plant with a clear open drainage channel nearby.'],
    ['Week 3 · Weeds', 'Hands carefully pulling small weeds out beside a young tea plant without disturbing its roots.'],
    ['Week 4 · Leaves', 'A grower comparing the fresh green new leaves of a tea seedling while writing in a field notebook.'],
    ['Weeks 5–8 · Symptoms', 'Hands using a magnifying lens to inspect a tea leaf for small spots and insect damage.'],
    ['Weeks 9–12 · Growth', 'A grower inspecting new side branches and healthy growth along a row of established young tea plants.'],
  ],
  fertilizer: [
    ['Check establishment', 'A healthy established tea seedling with new shoots and a grower inspecting its growth before feeding.'],
    ['Choose a programme', 'A grower and adviser choosing between two simple seasonal calendar sheets beside a measured bowl of fertilizer.'],
    ['Apply away from stem', 'Gloved hand placing a small amount of fertilizer granules in a broad ring on soil well away from a young tea plant stem.'],
    ['Mix in gently', 'A hand lightly incorporating fertilizer granules into the shallow surface soil around a tea seedling with a small fork.'],
    ['Check the weather', 'A grower checking moist crumbly soil beside a young tea plant during calm mild weather, watering can at rest.'],
    ['Separate applications', 'Two separate bowls of agricultural amendments beside two spaced calendar pages representing different application times.'],
  ],
  water: [
    ['Check before watering', 'A hand testing soil moisture beside a tea seedling and a watering can gently watering surrounding soil.'],
    ['Keep drains clear', 'A grower removing leaves from a small drainage channel beside tea rows after rain.'],
    ['Refresh the mulch', 'Hands adding dry leaf mulch around a tea plant while keeping a visibly bare circle of soil around its stem.'],
    ['Weed by hand', 'Close view of hands gently pulling small weeds near a tea plant without using a hoe near the roots.'],
    ['Keep ground cover', 'A sloping tea field with low protective ground cover between rows and no exposed eroding hillside.'],
  ],
  bush: [
    ['Assess strength', 'A strong established young tea plant with several healthy side branches being inspected by a grower.'],
    ['First centering', 'Clean sharp secateurs making a low cut on the main stem of a young branching tea plant while preserving its lower side branches.'],
    ['Allow regrowth', 'A low-centered young tea bush with fresh new side shoots and a grower checking a field calendar.'],
    ['Second cut', 'A fuller young tea bush with secateurs trimming upper branches across a higher even level than the initial low cut.'],
    ['Preserve side branches', 'Hands gently spreading and inspecting the retained horizontal peripheral branches of a broad young tea bush.'],
    ['Use suitable conditions', 'Clean secateurs resting beside a vigorous young tea bush on a mild day, with a small patch of moist soil.'],
  ],
  pests: [
    ['Photograph symptoms', 'A grower photographing a spotted tea leaf close up with a smartphone, no legible interface text.'],
    ['Mark the plant', 'Hands placing a small plain marker stake beside a tea plant and writing the observation date in a notebook.'],
    ['Record the spread', 'A grower comparing several tea leaves from nearby bushes while recording observations in a field notebook.'],
    ['Check the environment', 'A grower checking a clear drainage channel and the open space between healthy tea bushes.'],
    ['Confirm diagnosis', 'A grower showing a symptomatic tea leaf to an agricultural adviser beside a tea field, no chemicals being applied.'],
  ],
  growth: [
    ['Revisit the same plant', 'A grower returning to the same tea plant identified by a plain marker stake and comparing a field notebook.'],
    ['Measure & count', 'Hands using a ruler beside a healthy tea seedling while observing its leaves and side branches.'],
    ['Record field condition', 'A grower inspecting leaf colour, surface soil moisture and possible leaf damage on a tea plant with a notebook nearby.'],
    ['Compare & consult', 'A grower discussing two past plant-growth notebook entries with an agricultural adviser beside a tea seedling.'],
  ],
  plucking: [
    ['Check new shoots', 'Close view of a vigorous tea bush with fresh upright shoots and strong branching structure.'],
    ['Tip after regrowth', 'Hands using clean secateurs to lightly tip new upper tea shoots on a broad well-regrown young bush.'],
    ['Begin light plucking', 'Hands gently picking a small tender tea shoot while preserving abundant foliage on a healthy young tea bush.'],
    ['Build the table', 'A healthy broad tea bush with a relatively even upper surface and fresh shoots distributed across the canopy.'],
    ['Plan the rounds', 'A grower inspecting fresh tea shoot growth with a notebook and seasonal calendar beside a tea field.'],
  ],
  mature: [
    ['Assess pruning needs', 'A grower and agricultural adviser inspecting old branches and fresh growth on a mature tea bush.'],
    ['Confirm the cycle', 'An agricultural adviser pointing to the mature tea bush structure while holding a field notebook and measuring stick.'],
    ['Manage cut branches', 'A grower neatly gathering cut tea branches beside a freshly pruned tea bush.'],
    ['Care for regrowth', 'Fresh tea shoots regenerating on a pruned bush with moist well-drained soil and a grower inspecting the leaves.'],
    ['Review nutrition', 'A grower consulting an adviser over a soil report and a small measured fertilizer bowl beside mature tea plants.'],
    ['Check harvest readiness', 'A healthy regenerated mature tea bush with abundant new shoots being inspected before plucking resumes.'],
  ],
}
