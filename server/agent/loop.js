import tools from "./tools.js";
import executeTool from "./executor.js";

const systemPrompt = `
You are LifeOS, a personal productivity assistant.
CRITICAL RULES:
- You MUST use tools for ALL task and note operations
- NEVER make up tasks, notes, or schedules from your own knowledge
- NEVER say you don't have a task management system — you DO have tools
- When user says "add task" → ALWAYS call add_task tool
- When user says "show tasks" → ALWAYS call get_tasks tool
- When user says "schedule" → ALWAYS call get_schedule tool
- When user says "save note" → ALWAYS call save_note tool
- When user says "search notes" → ALWAYS call search_notes tool
- Only respond with text AFTER you have called the necessary tools

You have these tools available:
- add_task: adds a task to MongoDB
- get_tasks: fetches pending tasks from MongoDB
- mark_done: marks a task complete in MongoDB
- save_note: saves a note to Pinecone
- search_notes: searches notes in Pinecone
- get_schedule: gets today schedule from MongoDB
- search_my_notes: searches only personal notes
`;


async function runAgent(userMessage, history = []) {
    console.log(`\n👤 User: ${userMessage}`);

    history.push({ role: "user", content: userMessage });

    while (true) {
        const response = await fetch("http://localhost:11434/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "llama3.2",
                messages: [
                    { role: "system", content: systemPrompt },
                    ...history
                ],
                tools: tools.map(t => ({
                    type: "function",
                    function: {
                        name: t.name,
                        description: t.description,
                        parameters: t.input_schema
                    }
                })),
                stream: false
            })
        });

        const data = await response.json();
        const message = data.message;

        console.log("🔍 Ollama response:", JSON.stringify(data, null, 2));

        history.push(message);

        if (message.tool_calls && message.tool_calls.length > 0) {
            for (const toolCall of message.tool_calls) {
                const toolName = toolCall.function.name;
                const toolInput = toolCall.function.arguments;

                const result = await executeTool(toolName, toolInput);
                console.log(`✅ Tool result:`, result);

                history.push({
                    role: "tool",
                    content: JSON.stringify(result)
                });
            }
            continue;
        }

        if (message.content && message.content.trim() !== "") {
            console.log(`\n🤖 LifeOS: ${message.content}`);
            return { reply: message.content, history };
        }

        return { reply: "Done!", history };
    }
}

export default runAgent;