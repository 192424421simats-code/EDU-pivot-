export const callClaudeAPI = async (messages, tools = [], system = "") => {
  const apiKey = localStorage.getItem('anthropic_api_key');
  
  if (!apiKey) {
    // Mock response if no API key is provided
    return new Promise((resolve) => setTimeout(() => resolve(`
      \`\`\`json
      {
        "status": "mock",
        "message": "Please configure your Anthropic API key in localStorage with key 'anthropic_api_key' to use live AI."
      }
      \`\`\`
    `), 1500));
  }

  const payload = {
    model: "claude-3-7-sonnet-20250219",
    max_tokens: 2048,
    system,
    messages
  };

  if (tools && tools.length > 0) {
    payload.tools = tools;
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-cors-allowed-origins": "*", 
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || "Failed to fetch from Claude API");
    }

    const data = await res.json();
    let text = data.content[0]?.text || "";
    return text;
  } catch (err) {
    console.error("AI Service Error:", err);
    throw err;
  }
};

/**
 * Safely parses JSON from Claude responses that might be wrapped in Markdown backticks.
 */
export const parseAIJSON = (text) => {
  try {
    const cleaned = text.replace(/```json|```/gi, "").trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse AI JSON:", err);
    throw err;
  }
};
