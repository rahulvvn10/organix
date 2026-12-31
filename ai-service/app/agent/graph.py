from langgraph.graph import StateGraph, MessagesState, START
from langgraph.prebuilt import ToolNode, tools_condition
from app.tools.task_tools import create_task
from app.agent.llm import llm
from langgraph.checkpoint.memory import InMemorySaver
from app.tools.document_tools import search_documents
from app.tools.information_tools import extract_document_information


tools = [
    search_documents,
    extract_document_information,
    create_task
]

llm_with_tools = llm.bind_tools(tools)


def agent_node(state: MessagesState):
    response = llm_with_tools.invoke(state["messages"])

    return {
        "messages": [response]
    }


tool_node = ToolNode(tools)


graph_builder = StateGraph(MessagesState)

graph_builder.add_node("agent", agent_node)
graph_builder.add_node("tools", tool_node)

graph_builder.add_edge(START, "agent")

graph_builder.add_conditional_edges(
    "agent",
    tools_condition
)

graph_builder.add_edge("tools", "agent")

memory = InMemorySaver()

graph = graph_builder.compile(
    checkpointer=memory
)