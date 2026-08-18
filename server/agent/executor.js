
import Task from "../db/models/task.js";
import Note from "../db/models/note.js";
import {storeNote,searchNotes,searchSimilar} from "../rag/vectorstore.js";


// ─── HELPER: Generate embedding for RAG ───────────────────────────

// ─── HELPER: Cosine similarity for semantic search ────────────────

// ─── TOOL EXECUTOR ────────────────────────────────────────────────
async function executeTool(toolName, toolInput) {
    console.log(`⚙️  Executing: ${toolName}`, toolInput);

    // ADD TASK
    if (toolName === "save_note") {
        console.log('save_note tool called');
        // save to MongoDB for record keeping
        const note = await Note.create({
            title: toolInput.title,
            content: toolInput.content,
        });
        console.log('MongoDB note saved,now storing in Pinecone...');

        // save to Pinecone for semantic search
        await storeNote(toolInput.title, toolInput.content);

        return {
            success: true,
            note,
            message: `Note "${note.title}" saved`
        };
    }

    // GET TASKS
    if (toolName === "get_tasks") {
        const filter = { done: false };
        if (toolInput.priority) filter.priority = toolInput.priority;
        const tasks = await Task.find(filter).sort({ createdAt: -1 });
        return {
            success: true,
            tasks,
            count: tasks.length,
        };
    }

    // MARK DONE
    if (toolName === "mark_done") {
        const searchTerm=toolInput.taskTitle || toolInput.taskId;
        if(!searchTerm){
            return{success:false,message:"Please provide a task title"};
        }
        const task =await Task.findOneAndUpdate(
            {
                title: {$regex: searchTerm, $options: "i"},
                done: false
            },
            {done:true},
            {returnDocument:"after"}
        );
        if (!task) return { success: false, message: "Task not found" };
        return {
            success: true,
            message: `Task "${task.title}" marked as complete`,
        };
    }

    // SAVE NOTE
    if (toolName === "search_notes") {
        // search Pinecone for semantically similar notes and documents
        const results = await searchSimilar(toolInput.query, 3);

        if (results.length === 0) {
            return { success: true, results: [], message: "No relevant notes found" };
        }

        return { success: true, results };
    }

    if(toolName==="search_my_notes"){
        const results=await searchNotes(toolInput.query,3);
        if(results.length===0){
            return{success:true,results:[],message:"No personal notes found"};
        }
        return {success:true,results};
    }

    // GET SCHEDULE
    if (toolName === "get_schedule") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // get today's tasks + all high priority pending tasks
        const tasks = await Task.find({
            done: false,
            $or: [
                { deadline: { $gte: today, $lt: tomorrow } },
                { priority: "high" },
            ],
        }).sort({ priority: -1, deadline: 1 });

        return { success: true, tasks, count: tasks.length };
    }

    return { success: false, message: `Unknown tool: ${toolName}` };
}

export default executeTool;