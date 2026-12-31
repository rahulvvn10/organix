
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel
from langchain_core.messages import HumanMessage

from app.agent.graph import graph

router = APIRouter()


class AgentRequest(BaseModel):
    message: str
    thread_id: str


@router.post("/chat")
def chat_with_agent(data: AgentRequest, request: Request):
    auth_cookie = request.headers.get("cookie")

    if not auth_cookie:
        raise HTTPException(
            status_code=401,
            detail="Authentication required"
        )

    try:
        response = graph.invoke(
            {
                "messages": [
                    HumanMessage(content=data.message)
                ]
            },
            config={
                "configurable": {
                    "thread_id": data.thread_id,
                    "auth_cookie": auth_cookie
                }
            }
        )

        final_message = response["messages"][-1]

        return {
            "message": final_message.content
        }

    except Exception as error:
        print("Agent execution error:", error)
        raise HTTPException(
            status_code=500,
            detail="Agent execution failed"
        )
