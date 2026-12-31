from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env")

from langchain_core.messages import HumanMessage
from app.agent.graph import graph


config = {
    "configurable": {
        "thread_id": "organix-test-user-1"
    }
}


first_response = graph.invoke(
    {
        "messages": [
            HumanMessage(
                content="My name is Alex. Remember that."
            )
        ]
    },
    config=config
)

print("\nFirst response:")
print(first_response["messages"][-1].content)


second_response = graph.invoke(
    {
        "messages": [
            HumanMessage(
                content="What is my name?"
            )
        ]
    },
    config=config
)

print("\nSecond response:")
print(second_response["messages"][-1].content)