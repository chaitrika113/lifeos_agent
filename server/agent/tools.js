const tools=[
    {
        name: "add_task",
        description: "Adds a new task to the user's task list. Call this when the user mentions anything they need to do, finish, complete, or work on.",
        input_schema: {
            type: "object",
            properties: {
                title: {
                    type: "string",
                    description: "The task title"
                },
                priority: {
                    type: "string",
                    enum: ["low", "medium", "high"],
                    description: "Priority level — infer this from the user's message. Default medium."
                },
                deadline: {
                    type: "string",
                    description: "Deadline in ISO format e.g. 2024-05-10T18:00:00. Only include if user mentions a date or time."
                }
            },
            required: ["title"]
        }
    },
    {
        name: "get_tasks",
        description: "Fetches all pending tasks. Call this when user asks about their tasks, schedule, what to do, or what's pending.",
        input_schema: {
            type: "object",
            properties: {
                priority: {
                    type: "string",
                    enum: ["low", "medium", "high"],
                    description: "Optional — filter by priority if user specifies"
                }
            },
            required: []
        }
    },
    {
        name: "mark_done",
        description: "Marks a task as complete. Call this when user says they finished or completed a task.Pass the task title as task title as taskTitle.",
        input_schema: {
            type: "object",
            properties: {
                taskId: {
                    type: "string",
                    description: "The title of the task to mark as complete"
                }
            },
            required: ["taskTitle"]
        }
    },
    {
        name: "save_note",
        description: "Saves a note for the user. Call this when user wants to save, store, remember, or write down something.",
        input_schema: {
            type: "object",
            properties: {
                title: {
                    type: "string",
                    description: "Short title for the note"
                },
                content: {
                    type: "string",
                    description: "Full content of the note"
                }
            },
            required: ["title", "content"]
        }
    },
    {
        name: "search_notes",
        description: "Searches saved notes using semantic search. Call this when user asks about something they wrote, saved, or wants to recall.",
        input_schema: {
            type: "object",
            properties: {
                query: {
                    type: "string",
                    description: "What to search for in the notes"
                }
            },
            required: ["query"]
        }
    },
    {
        name: "get_schedule",
        description: "Returns today's tasks sorted by priority and deadline. Call this when user asks about their day, plan, or schedule.",
        input_schema: {
            type: "object",
            properties: {},
            required: []
        }
    },
    {
        name:"search_my_notes",
        description: "Searches only the notes that the user personally wrote and saved.Use this when user asks about their own notes specifically,not upload documents.",
        input_schema: {
            type:"object",
            properties: {
                query: {
                    type: "string",
                    description: "what to search for in the users personal notes"
                }
            },
            required: ["query"]
        }
    }

];
export default tools;