import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export const generateCampaignContent = async (theme, type = 'full') => {
  try {
    const prompts = {
      full: `Create a detailed D&D 5e campaign based on the theme: "${theme}".

Include:
1. Campaign Title and Overview
2. Main Quest/Plot Hook (2-3 paragraphs)
3. Three Main NPCs with names, roles, and personalities
4. Three Initial Encounters/Adventure Ideas
5. Three Locations/Areas with descriptions
6. Campaign tone and themes

Format the response as JSON with this structure:
{
  "title": "campaign title",
  "overview": "brief overview",
  "plotHook": "detailed plot hook",
  "npcs": [
    {"name": "name", "role": "role", "description": "personality and background"}
  ],
  "encounters": [
    {"name": "encounter name", "description": "what happens", "cr": "suggested CR"}
  ],
  "locations": [
    {"name": "location name", "description": "what's here"}
  ],
  "tone": "campaign tone and themes"
}`,

      npcs: `Generate 5 interesting NPCs for a D&D campaign with the theme: "${theme}".

Each NPC should have:
- Name
- Race and class/occupation
- Personality traits
- Motivation
- A secret or hook

Format as JSON:
{
  "npcs": [
    {
      "name": "name",
      "race": "race",
      "occupation": "occupation",
      "personality": "personality description",
      "motivation": "what drives them",
      "secret": "hidden aspect or plot hook"
    }
  ]
}`,

      encounters: `Create 5 exciting combat encounters for a D&D campaign with theme: "${theme}".

Each encounter should include:
- Name
- Description of the scenario
- Suggested monsters/enemies
- Challenge Rating (CR 1-10)
- Unique twist or mechanic

Format as JSON:
{
  "encounters": [
    {
      "name": "encounter name",
      "description": "what's happening",
      "monsters": ["monster types"],
      "cr": "CR number",
      "twist": "unique element"
    }
  ]
}`,

      locations: `Design 5 interesting locations for a D&D campaign with theme: "${theme}".

Each location should have:
- Name
- Description
- Notable features
- Potential encounters or quests
- Secrets or hidden elements

Format as JSON:
{
  "locations": [
    {
      "name": "location name",
      "description": "overall description",
      "features": ["feature 1", "feature 2"],
      "hooks": "quest or encounter ideas",
      "secrets": "hidden elements"
    }
  ]
}`,

      monsters: `Generate 3 custom monsters for a D&D campaign with theme: "${theme}".

Each monster should include:
- Name
- Type (beast, humanoid, aberration, etc.)
- Challenge Rating (1-10)
- Description and appearance
- Special abilities or tactics
- Lore/background

Format as JSON:
{
  "monsters": [
    {
      "name": "monster name",
      "type": "creature type",
      "cr": "CR number",
      "description": "appearance and behavior",
      "abilities": ["special ability descriptions"],
      "lore": "background and how it fits the theme"
    }
  ]
}`
    };

    const prompt = prompts[type] || prompts.full;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert D&D 5e Dungeon Master creating engaging campaign content. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error generating campaign content:', error);
    throw error;
  }
};

export const generateMonsterStats = async (monsterDescription) => {
  try {
    const prompt = `Generate D&D 5e stats for this monster: "${monsterDescription}"

Provide:
- Name
- HP (max HP)
- AC (Armor Class)
- Initiative bonus
- Challenge Rating
- Type (beast, humanoid, etc.)

Format as JSON:
{
  "name": "monster name",
  "maxHp": number,
  "ac": number,
  "initiative": number,
  "cr": "CR value",
  "type": "creature type"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are a D&D 5e expert generating balanced monster statistics. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error('Error generating monster stats:', error);
    throw error;
  }
};

export const generateNPCDialog = async (npcName, context, playerMessage) => {
  try {
    const prompt = `You are ${npcName} in a D&D campaign. Context: ${context}

Player says: "${playerMessage}"

Respond in character as ${npcName}. Keep it concise (2-3 sentences max).`;

    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are roleplaying as an NPC in a D&D campaign. Stay in character and be engaging."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.9,
      max_tokens: 200
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error generating NPC dialog:', error);
    throw error;
  }
};
