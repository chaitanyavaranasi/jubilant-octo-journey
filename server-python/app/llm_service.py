from anthropic import Anthropic
from app.config import settings
import json

client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)

async def generate_campaign_content(theme: str, content_type: str = "full"):
    """Generate campaign content using Claude"""

    prompts = {
        "full": f"""Create a detailed D&D 5e campaign based on the theme: "{theme}".

Include:
1. Campaign Title and Overview
2. Main Quest/Plot Hook (2-3 paragraphs)
3. Three Main NPCs with names, roles, and personalities
4. Three Initial Encounters/Adventure Ideas
5. Three Locations/Areas with descriptions
6. Campaign tone and themes

Respond with valid JSON matching this structure:
{{
  "title": "campaign title",
  "overview": "brief overview",
  "plotHook": "detailed plot hook",
  "npcs": [
    {{"name": "name", "role": "role", "description": "personality and background"}}
  ],
  "encounters": [
    {{"name": "encounter name", "description": "what happens", "cr": "suggested CR"}}
  ],
  "locations": [
    {{"name": "location name", "description": "what's here"}}
  ],
  "tone": "campaign tone and themes"
}}""",

        "npcs": f"""Generate 5 interesting NPCs for a D&D campaign with the theme: "{theme}".

Respond with valid JSON:
{{
  "npcs": [
    {{
      "name": "name",
      "race": "race",
      "occupation": "occupation",
      "personality": "personality description",
      "motivation": "what drives them",
      "secret": "hidden aspect or plot hook"
    }}
  ]
}}""",

        "encounters": f"""Create 5 exciting combat encounters for a D&D campaign with theme: "{theme}".

Respond with valid JSON:
{{
  "encounters": [
    {{
      "name": "encounter name",
      "description": "what's happening",
      "monsters": ["monster types"],
      "cr": "CR number",
      "twist": "unique element"
    }}
  ]
}}""",

        "locations": f"""Design 5 interesting locations for a D&D campaign with theme: "{theme}".

Respond with valid JSON:
{{
  "locations": [
    {{
      "name": "location name",
      "description": "overall description",
      "features": ["feature 1", "feature 2"],
      "hooks": "quest or encounter ideas",
      "secrets": "hidden elements"
    }}
  ]
}}"""
    }

    prompt = prompts.get(content_type, prompts["full"])

    message = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=4000,
        temperature=0.8,
        messages=[{
            "role": "user",
            "content": prompt
        }]
    )

    # Extract JSON from response
    response_text = message.content[0].text

    # Try to parse JSON, handling markdown code blocks
    try:
        if "```json" in response_text:
            json_start = response_text.find("```json") + 7
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()
        elif "```" in response_text:
            json_start = response_text.find("```") + 3
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()

        return json.loads(response_text)
    except json.JSONDecodeError:
        # If JSON parsing fails, return the raw text
        return {"content": response_text}

async def adapt_campaign_to_action(
    campaign_context: dict,
    player_action: str,
    actor: str,
    recent_events: list
) -> dict:
    """
    AI-driven campaign adaptation based on player actions.

    This is the magic feature - the AI analyzes what the player did
    and generates consequences, story changes, and new possibilities.
    """

    # Build context from recent events
    events_summary = "\n".join([
        f"- {event['actor']}: {event['description']}"
        for event in recent_events[-10:]  # Last 10 events
    ])

    prompt = f"""You are the AI assistant for a D&D Dungeon Master. A player just took an action that could change the campaign.

Campaign Context:
- Title: {campaign_context.get('name', 'Unknown Campaign')}
- Active NPCs: {len(campaign_context.get('npcs', []))}
- Current Location: {campaign_context.get('current_location', 'Unknown')}

Recent Events:
{events_summary}

Player Action:
{actor} {player_action}

Based on this action, generate:
1. Immediate consequences (what happens right now)
2. Story adaptations (how does this change the narrative)
3. New opportunities (what doors does this open)
4. Potential complications (what could go wrong)
5. NPC reactions (how do relevant NPCs respond)

Respond with valid JSON:
{{
  "immediate": "What happens immediately",
  "story_impact": "How this changes the story",
  "opportunities": ["new possibility 1", "new possibility 2"],
  "complications": ["potential complication 1", "potential complication 2"],
  "npc_reactions": [
    {{"npc": "NPC name", "reaction": "how they react"}}
  ],
  "suggested_dm_narration": "Suggested narration for the DM to read"
}}"""

    message = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=2000,
        temperature=0.9,  # Higher temperature for creative adaptation
        messages=[{
            "role": "user",
            "content": prompt
        }]
    )

    response_text = message.content[0].text

    # Parse JSON response
    try:
        if "```json" in response_text:
            json_start = response_text.find("```json") + 7
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()
        elif "```" in response_text:
            json_start = response_text.find("```") + 3
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()

        return json.loads(response_text)
    except json.JSONDecodeError:
        return {
            "immediate": response_text,
            "story_impact": "See immediate response",
            "opportunities": [],
            "complications": [],
            "npc_reactions": [],
            "suggested_dm_narration": response_text
        }

async def generate_monster_stats(description: str):
    """Generate D&D 5e monster stats from description"""

    prompt = f"""Generate D&D 5e stats for this monster: "{description}"

Respond with valid JSON:
{{
  "name": "monster name",
  "maxHp": number,
  "ac": number,
  "initiative": number,
  "cr": "CR value",
  "type": "creature type"
}}"""

    message = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=500,
        temperature=0.7,
        messages=[{
            "role": "user",
            "content": prompt
        }]
    )

    response_text = message.content[0].text

    try:
        if "```json" in response_text:
            json_start = response_text.find("```json") + 7
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()
        elif "```" in response_text:
            json_start = response_text.find("```") + 3
            json_end = response_text.find("```", json_start)
            response_text = response_text[json_start:json_end].strip()

        return json.loads(response_text)
    except json.JSONDecodeError:
        return {"error": "Failed to parse monster stats"}

async def generate_npc_dialog(npc_name: str, context: str, player_message: str):
    """Generate NPC dialog in character"""

    prompt = f"""You are {npc_name} in a D&D campaign. Context: {context}

Player says: "{player_message}"

Respond in character as {npc_name}. Keep it concise (2-3 sentences max)."""

    message = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=200,
        temperature=0.9,
        messages=[{
            "role": "user",
            "content": prompt
        }]
    )

    return message.content[0].text
