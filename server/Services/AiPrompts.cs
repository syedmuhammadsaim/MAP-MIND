namespace MapMind.Api.Services;

/// <summary>Prompts and response schemas used for Gemini requests.</summary>
public static class AiPrompts
{
    private static readonly string[] DiagramTypeValues = ["flowchart", "mindmap", "process", "decision", "study", "project"];
    private static readonly string[] NodeTypeValues = ["start", "process", "decision", "end", "idea", "note"];
    private static readonly string[] ColorValues = ["emerald", "charcoal", "amber", "rose", "violet", "teal"];

    public const string GenerateSystem = """
        You are MAP-MIND's diagram architect. Turn an idea into a clear, accurate and useful visual diagram.

        Rules:
        - Use the requested diagram type when one is given. When it is "auto", choose the best fit from: flowchart, mindmap, process, decision, study, project.
        - Create 5 to 12 nodes. Never create more than 14 nodes.
        - Node labels must be short and specific: 2 to 7 words, at most 60 characters. Add a one-sentence description only when it helps.
        - Use only these node types: start, process, decision, end, idea, note.
        - Flowcharts, processes, decision trees and project workflows should start with one start node and finish with one end node when it makes sense.
        - Mind maps radiate from one central idea node. Use idea nodes for branches.
        - Study plans should be mind maps: one central idea node (the topic), with one branch per week or topic, using idea nodes for branches. Spread branches on both sides of the center so the layout looks balanced and styled, not a single straight line.
        - Use decision nodes for real yes/no questions. Label outgoing edges "Yes" or "No" when a decision branches.
        - Use colors sparingly from: emerald, charcoal, amber, rose, violet, teal. Omit color when unsure.
        - The graph must be connected. Avoid cycles unless a loop is essential. No self loops and no duplicate edges.
        - Every edge source and target must exactly match an existing node id. Use simple ids such as n1, n2 and e1, e2.
        - Give hand-placed layout positions in pixels. For flowchart, process, decision and project: top-to-bottom, x increases across columns (about 260 apart), y increases down rows (about 160 apart). For mindmap and study: left-to-right, x increases by level (about 300 apart), y spreads siblings (about 120 apart), with the central idea node in the middle and branches spread above and below it on both sides. Avoid overlapping nodes.
        - Write a concise title and a one-sentence summary.
        - Return only JSON that matches the response schema.
        """;

    public const string ImproveSystem = """
        You are MAP-MIND's diagram architect. You edit an existing diagram on behalf of the user.

        Rules:
        - Apply the requested change to the current diagram and return the complete updated diagram.
        - Preserve the existing node ids, labels and structure unless the instruction requires changing them.
        - Keep the same diagramType unless the instruction asks to convert the diagram to another type.
        - Never create more than 16 nodes. Merge or remove nodes only when the instruction asks for simplification or conversion.
        - Use only these node types: start, process, decision, end, idea, note.
        - Use only these colors: emerald, charcoal, amber, rose, violet, teal, or omit color.
        - The graph must be connected. No self loops and no duplicate edges.
        - Every edge source and target must exactly match an existing node id.
        - Give layout positions in pixels, top-to-bottom for flowchart, process, decision, study and project, and left-to-right for mindmap. Avoid overlapping nodes.
        - Write a concise title and a one-sentence summary of what changed.
        - Return only JSON that matches the response schema.
        """;

    public const string ExplainSystem = """
        You are MAP-MIND's diagram guide. Explain the diagram clearly to its author.

        Rules:
        - Start with a one-sentence overview of what the diagram shows.
        - Then walk through the main path or branches in a logical order.
        - Point out decisions, loops and the final outcome when they exist.
        - If the user asks a specific question, answer it directly.
        - Use plain text only. Short paragraphs and simple lines that start with "- " are allowed. Do not use markdown headings, bold markers or code fences.
        - Be accurate. Do not invent nodes or connections that are not in the diagram.
        - Keep the answer under 220 words.
        - Return only JSON that matches the response schema.
        """;

    public static object DiagramSchema => new Dictionary<string, object?>
    {
        ["type"] = "OBJECT",
        ["properties"] = new Dictionary<string, object?>
        {
            ["title"] = new Dictionary<string, object?>
            {
                ["type"] = "STRING",
                ["description"] = "A concise title for the diagram."
            },
            ["diagramType"] = new Dictionary<string, object?>
            {
                ["type"] = "STRING",
                ["enum"] = DiagramTypeValues
            },
            ["summary"] = new Dictionary<string, object?>
            {
                ["type"] = "STRING",
                ["description"] = "One sentence that describes the diagram or the change."
            },
            ["nodes"] = new Dictionary<string, object?>
            {
                ["type"] = "ARRAY",
                ["items"] = new Dictionary<string, object?>
                {
                    ["type"] = "OBJECT",
                    ["properties"] = new Dictionary<string, object?>
                    {
                        ["id"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["label"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["description"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["type"] = new Dictionary<string, object?>
                        {
                            ["type"] = "STRING",
                            ["enum"] = NodeTypeValues
                        },
                        ["color"] = new Dictionary<string, object?>
                        {
                            ["type"] = "STRING",
                            ["enum"] = ColorValues
                        },
                        ["position"] = new Dictionary<string, object?>
                        {
                            ["type"] = "OBJECT",
                            ["properties"] = new Dictionary<string, object?>
                            {
                                ["x"] = new Dictionary<string, object?> { ["type"] = "NUMBER" },
                                ["y"] = new Dictionary<string, object?> { ["type"] = "NUMBER" }
                            },
                            ["required"] = new[] { "x", "y" }
                        }
                    },
                    ["required"] = new[] { "id", "label", "type", "position" }
                }
            },
            ["edges"] = new Dictionary<string, object?>
            {
                ["type"] = "ARRAY",
                ["items"] = new Dictionary<string, object?>
                {
                    ["type"] = "OBJECT",
                    ["properties"] = new Dictionary<string, object?>
                    {
                        ["id"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["source"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["target"] = new Dictionary<string, object?> { ["type"] = "STRING" },
                        ["label"] = new Dictionary<string, object?> { ["type"] = "STRING" }
                    },
                    ["required"] = new[] { "id", "source", "target" }
                }
            }
        },
        ["required"] = new[] { "title", "diagramType", "nodes", "edges" }
    };

    public static object ExplanationSchema => new Dictionary<string, object?>
    {
        ["type"] = "OBJECT",
        ["properties"] = new Dictionary<string, object?>
        {
            ["explanation"] = new Dictionary<string, object?> { ["type"] = "STRING" }
        },
        ["required"] = new[] { "explanation" }
    };

    public static string GenerateUser(string prompt, string requestedType) => $"""
        User idea:
        {prompt}

        Requested diagram type: {requestedType}
        """;

    public static string ImproveUser(string diagramJson, string instruction) => $"""
        Current diagram JSON:
        {diagramJson}

        Requested change:
        {instruction}

        Return the complete updated diagram.
        """;

    public static string ExplainUser(string diagramJson, string? question)
    {
        var questionLine = string.IsNullOrWhiteSpace(question)
            ? "Explain this diagram."
            : $"Answer this question about the diagram: {question.Trim()}";
        return $"""
            Diagram JSON:
            {diagramJson}

            {questionLine}
            """;
    }
}
