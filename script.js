// Wait for the DOM to load before attaching event listeners
document.addEventListener('DOMContentLoaded', () => {
  // Initial update for all role icons on page load
  updateRoleIcons();

  document.getElementById('matchForm').addEventListener('submit', async function (event) {
    event.preventDefault(); // Prevent form submission

    const primary = document.getElementById('primaryProfession').value;
    const secondary = document.getElementById('secondaryProfession').value;
    const details = document.getElementById('gameplayDetails').value.trim();

    // Show loading state
    const matchResultDiv = document.getElementById('matchResult');
    matchResultDiv.innerHTML = `<p>Finding your perfect match. Please wait...</p>`;
    matchResultDiv.classList.remove('hidden');

    try {
      // Attempt to get an advanced match from the AI language model
      const matchResponse = await getAdvancedMatch(primary, secondary, details);

      // Use fallback defaults if the response is missing expected values
      const matchedRole = (matchResponse.match && typeof matchResponse.match === 'string') ? matchResponse.match : "Unknown Role";
      const explanation = (matchResponse.explanation && typeof matchResponse.explanation === 'string') ? matchResponse.explanation : "No explanation provided.";

      // Generate the match result card HTML using the AI response
      matchResultDiv.innerHTML = `
        <h3>Your Match: ${matchedRole}</h3>
        <div class="role-card">
          <div class="role-icon" data-role="${matchedRole}"></div>
          <div class="role-info">
            <h4>${matchedRole}</h4>
            <p>${explanation}</p>
          </div>
        </div>
        <p>Primary Profession Selected: <strong>${primary}</strong></p>
        ${secondary ? `<p>Secondary Profession Selected: <strong>${secondary}</strong></p>` : ''}
        ${details ? `<p>Your Gameplay Details: ${details}</p>` : ''}
      `;
      updateRoleIcons();
    } catch (error) {
      console.error('Error fetching AI match:', error);
      // Fallback matching logic if the AI call fails
      const fallbackMapping = {
        "Guard": "Minefighter",
        "Chef": "Gatherer",
        "Fisher": "Forager",
        "Forager": "Alchemist",
        "Alchemist": "Forager",
        "Scout": "Gatherer",
        "Gatherer": "Chef",
        "Woodcutter": "Carpenter",
        "Carpenter": "Woodcutter",
        "Minefighter": "Bonewright",
        "Bonewright": "Minefighter",
        "Miner": "Blacksmith",
        "Blacksmith": "Miner",
        "Stonemason": "Blacksmith",
        "Watchperson": "Detective",
        "Detective": "Watchperson",
        "Leatherworker": "Merchant",
        "Merchant": "Leatherworker"
      };
      let fallbackMatch = fallbackMapping[primary] || "No match found";
      // If the fallback role appears in the gameplay details, pick an alternate role
      if (details && details.toLowerCase().includes(fallbackMatch.toLowerCase())) {
        const availableRoles = Object.keys({
          "Guard": "36px-Guard_icon.webp",
          "Chef": "36px-Chef_icon.webp",
          "Fisher": "36px-Fisher_icon.webp",
          "Forager": "36px-Forager_icon.webp",
          "Alchemist": "32px-Alchemist_icon.webp",
          "Scout": "36px-Scout_icon.webp",
          "Gatherer": "36px-Gatherer_icon.webp",
          "Woodcutter": "36px-Woodcutter_icon.webp",
          "Carpenter": "36px-Carpenter_icon.webp",
          "Minefighter": "36px-Minefighter_icon.webp",
          "Bonewright": "36px-Bonewright_icon.webp",
          "Miner": "36px-Miner_icon.webp",
          "Blacksmith": "36px-Blacksmith_icon.webp",
          "Stonemason": "30px-Stonemason_icon.webp",
          "Watchperson": "36px-Watchperson_icon.webp",
          "Detective": "32px-Detective_icon.webp",
          "Leatherworker": "36px-Leatherworker_icon.webp",
          "Merchant": "36px-Merchant_icon.webp"
        }).filter(role => role !== primary && !details.toLowerCase().includes(role.toLowerCase()));
        fallbackMatch = availableRoles.length > 0 ? availableRoles[0] : fallbackMatch;
      }
      matchResultDiv.innerHTML = `
        <h3>Your Match: ${fallbackMatch}</h3>
        <div class="role-card">
          <div class="role-icon" data-role="${fallbackMatch}"></div>
          <div class="role-info">
            <h4>${fallbackMatch}</h4>
            <p>We could not fetch an advanced match. Here's our best guess based on your selections.</p>
          </div>
        </div>
        <p>Primary Profession Selected: <strong>${primary}</strong></p>
        ${secondary ? `<p>Secondary Profession Selected: <strong>${secondary}</strong></p>` : ''}
        ${details ? `<p>Your Gameplay Details: ${details}</p>` : ''}
      `;
      updateRoleIcons();
    }
  });
});

/**
 * Calls the AI language model to get an advanced matchmaking response.
 * It instructs the LLM to respond in valid JSON adhering exactly to the following interface:
 *
 * interface AdvancedMatchResponse {
 *   match: string;        // The best matching role based on the user's inputs.
 *   explanation: string;  // A detailed explanation for your choice.
 * }
 *
 * IMPORTANT: Analyze the inputs carefully. Do NOT choose a role that the player indicates
 * they plan to pursue in the "Gameplay Details". Instead, select a role that is complementary
 * to the user's current or planned professions.
 */
async function getAdvancedMatch(primary, secondary, details) {
  // Define context for role descriptions
  const roleContext = `
Guard: Engage in combat to unlock higher-level monsters and gear in the Hopeport area.
Chef: Prepare various food items that can be sold to the Head Chef or utilized in bounties.
Fisher: Catch fish to sell to the Fishmonger or use in Chef recipes.
Forager: Gather ingredients for potions, bait for passive fishing activities, and pieces to repair the Fallen Monument.
Alchemist: Brew potions using gathered ingredients.
Scout: Unlock higher-level monsters and gear in the Hopeforest area.
Gatherer: Collect items for potions, ingredients for cooking, and bones for crafting.
Woodcutter: Harvest logs for carpentry and access shortcuts within Hopeforest.
Carpenter: Craft poles, staves, and planks for various professions.
Minefighter: Unlock higher-level monsters and gear in the Mine of Mantuban area.
Bonewright: Create melee weapons, ranged weapons, and shields specific to the Guardian class.
Miner: Extract minerals for use in blacksmithing and stonemasonry.
Blacksmith: Forge weapons and shields tailored for the Cryoknight class.
Stonemason: Craft weapons and shields designed for the Hammermage class.
Watchperson: Unlock higher-level monsters and gear in the Crenopolis area.
Detective: Apprehend thieves, conduct investigations, unlock crime den raids, and utilize the Detect Aura spell.
Leatherworker: Process hides into leathers for use in armor crafting.
Merchant: Complete bounties, initiate ventures to acquire rare items for various recipes, and earn discounts at the Hide Stall.
  `;

  const promptMessage = `
Please return your advanced matchmaking decision as valid JSON conforming exactly to the following TypeScript interface:

interface AdvancedMatchResponse {
  match: string;        // The best matching role based on the user's inputs.
  explanation: string;  // A detailed explanation for your choice.
}

Important: Analyze the inputs carefully. Do NOT choose a role that the player indicates they plan to pursue in the "Gameplay Details". Instead, select a role that is complementary to the user's current or planned professions.

Inputs:
- Primary Profession: ${primary}
- Secondary Profession: ${secondary || "None"}
- Gameplay Details: ${details || "Not provided"}

Detailed Role Descriptions:
${roleContext}

Provide the most complementary match that does not conflict with the user's stated gameplay intentions.
`;

  const response = await fetch('/api/ai_completion', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({ prompt: promptMessage, data: { primary, secondary, details } })
  });

  if (!response.ok) {
    throw new Error('Failed to fetch advanced match');
  }

  const data = await response.json();

  // Validate that the response has the expected structure.
  const advancedMatch = {
    match: (data.match && typeof data.match === 'string') ? data.match : "Unknown Role",
    explanation: (data.explanation && typeof data.explanation === 'string') ? data.explanation : "No explanation provided."
  };

  return advancedMatch;
}

function updateRoleIcons() {
  const iconMapping = {
    "Guard": "36px-Guard_icon.webp",
    "Chef": "36px-Chef_icon.webp",
    "Fisher": "36px-Fisher_icon.webp",
    "Forager": "36px-Forager_icon.webp",
    "Alchemist": "32px-Alchemist_icon.webp",
    "Scout": "36px-Scout_icon.webp",
    "Gatherer": "36px-Gatherer_icon.webp",
    "Woodcutter": "36px-Woodcutter_icon.webp",
    "Carpenter": "36px-Carpenter_icon.webp",
    "Minefighter": "36px-Minefighter_icon.webp",
    "Bonewright": "36px-Bonewright_icon.webp",
    "Miner": "36px-Miner_icon.webp",
    "Blacksmith": "36px-Blacksmith_icon.webp",
    "Stonemason": "30px-Stonemason_icon.webp",
    "Watchperson": "36px-Watchperson_icon.webp",
    "Detective": "32px-Detective_icon.webp",
    "Leatherworker": "36px-Leatherworker_icon.webp",
    "Merchant": "36px-Merchant_icon.webp"
  };

  document.querySelectorAll('.role-icon').forEach(icon => {
    const role = icon.getAttribute('data-role');
    const fileName = iconMapping[role];
    if (fileName) {
      icon.innerHTML = `<img src="/${fileName}" alt="${role} Icon" />`;
    }
  });
}