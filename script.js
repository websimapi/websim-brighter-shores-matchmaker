// Wait for the DOM to load before attaching event listeners
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('matchForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Prevent form submit
    
    const primary = document.getElementById('primaryProfession').value;
    const secondary = document.getElementById('secondaryProfession').value;
    
    // Predefined mapping for recommended complementary professions
    const matchMapping = {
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
    
    // Role descriptions for display
    const roleDescriptions = {
      "Guard": "Engage in combat to unlock higher-level monsters and gear in the Hopeport area.",
      "Chef": "Prepare various food items that can be sold to the Head Chef or utilized in bounties.",
      "Fisher": "Catch fish to sell to the Fishmonger or use in Chef recipes.",
      "Forager": "Gather ingredients for potions, bait for passive fishing activities, and pieces to repair the Fallen Monument.",
      "Alchemist": "Brew potions using gathered ingredients.",
      "Scout": "Unlock higher-level monsters and gear in the Hopeforest area.",
      "Gatherer": "Collect items for potions, ingredients for cooking, and bones for crafting.",
      "Woodcutter": "Harvest logs for carpentry and access shortcuts within Hopeforest.",
      "Carpenter": "Craft poles, staves, and planks for various professions.",
      "Minefighter": "Unlock higher-level monsters and gear in the Mine of Mantuban area.",
      "Bonewright": "Create melee weapons, ranged weapons, and shields specific to the Guardian class.",
      "Miner": "Extract minerals for use in blacksmithing and stonemasonry.",
      "Blacksmith": "Forge weapons and shields tailored for the Cryoknight class.",
      "Stonemason": "Craft weapons and shields designed for the Hammermage class.",
      "Watchperson": "Unlock higher-level monsters and gear in the Crenopolis area.",
      "Detective": "Apprehend thieves, conduct investigations, unlock crime den raids, and utilize the Detect Aura spell.",
      "Leatherworker": "Process hides into leathers for use in armor crafting.",
      "Merchant": "Complete bounties, initiate ventures to acquire rare items for various recipes, and earn discounts at the Hide Stall."
    };
    
    // Determine recommended match based on primary profession first
    let matchedRole = matchMapping[primary] || "";
    if (!matchedRole && secondary) {
      matchedRole = matchMapping[secondary] || "";
    }
    if (!matchedRole) {
      matchedRole = "No match found";
    }
    
    // Generate the match result card HTML
    const matchResultDiv = document.getElementById('matchResult');
    matchResultDiv.innerHTML = `
      <h3>Your Match: ${matchedRole}</h3>
      <div class="role-card">
        <div class="role-icon" data-role="${matchedRole}">${matchedRole.charAt(0)}</div>
        <div class="role-info">
          <h4>${matchedRole}</h4>
          <p>${roleDescriptions[matchedRole] || ""}</p>
        </div>
      </div>
      <p>Based on your primary profession of <strong>${primary}</strong>, we suggest a match with <strong>${matchedRole}</strong> for optimal synergy!</p>
    `;
    matchResultDiv.classList.remove('hidden');
  });
});